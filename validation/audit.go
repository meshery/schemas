package validation

import (
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"

	"github.com/getkin/kin-openapi/openapi3"
)

// httpMethods are the HTTP methods checked in path-item operations.
var httpMethods = []string{"get", "post", "put", "patch", "delete", "head", "options", "trace"}

// constructSpec is the per-construct scratchpad passed to construct-walker
// callbacks (walkValidatedConstructSpecs and walkAuditConstructSpecs). It
// carries everything both the validator and the endpoint indexer need about
// one <version>/<construct>/api.yml, resolved in one place.
type constructSpec struct {
	Version      string
	Construct    string
	ConstructDir string
	APIYMLPath   string
	RelativePath string
	APIExists    bool
	Doc          *openapi3.T
	LoadErr      error
	// LoadErrIsRef is true when LoadErr is a broken $ref resolution failure
	// (Rule 49) rather than an unrelated filesystem/YAML error (Rule 12).
	// It is populated by walkAuditConstructSpecs using loadSpecWithRefCheck.
	LoadErrIsRef bool
	// Deprecated marks construct specs whose api.yml declares info.x-deprecated: true.
	// Deprecated constructs are validated with blocking rules only (see issue #730).
	Deprecated bool
}

// walkValidatedConstructSpecs is the canonical walker for non-deprecated
// construct specs in the schemas/constructs tree. It visits them in
// deterministic sorted order and invokes fn for each one: constructs whose
// api.yml declares info.x-deprecated: true are skipped, and only the latest
// valid version per construct is visited. The consumer-audit endpoint indexer
// uses this function; the schema validator (Audit) uses walkAuditConstructSpecs,
// which keeps a separate version selection for deprecated constructs (issue #730).
func walkValidatedConstructSpecs(rootDir string, fn func(constructSpec) error) error {
	constructsDir := filepath.Join(rootDir, "schemas", "constructs")

	info, err := os.Stat(constructsDir)
	if err != nil || !info.IsDir() {
		return nil
	}

	versionEntries, err := os.ReadDir(constructsDir)
	if err != nil {
		return err
	}
	sort.Slice(versionEntries, func(i, j int) bool {
		return versionEntries[i].Name() < versionEntries[j].Name()
	})

	latestByConstruct := make(map[string]constructSpec)
	for _, vEntry := range versionEntries {
		if !vEntry.IsDir() {
			continue
		}
		version := vEntry.Name()
		if !shouldValidateVersion(version) {
			continue
		}

		versionDir := filepath.Join(constructsDir, version)
		constructEntries, err := os.ReadDir(versionDir)
		if err != nil {
			continue
		}
		sort.Slice(constructEntries, func(i, j int) bool {
			return constructEntries[i].Name() < constructEntries[j].Name()
		})

		for _, cEntry := range constructEntries {
			if !cEntry.IsDir() {
				continue
			}

			constructDir := filepath.Join(versionDir, cEntry.Name())
			apiYmlPath := filepath.Join(constructDir, "api.yml")
			if _, err := os.Stat(apiYmlPath); err != nil {
				continue
			}

			spec := constructSpec{
				Version:      version,
				Construct:    cEntry.Name(),
				ConstructDir: constructDir,
				APIYMLPath:   apiYmlPath,
				RelativePath: relativeToRoot(apiYmlPath, rootDir),
				APIExists:    true,
			}

			doc, loadErr := loadAPISpec(apiYmlPath)
			if loadErr != nil {
				spec.LoadErr = loadErr
			} else {
				if isDeprecatedDoc(doc) {
					continue
				}
				spec.Doc = doc
			}

			prev, ok := latestByConstruct[spec.Construct]
			if !ok || compareAPIVersions(spec.Version, prev.Version) > 0 {
				latestByConstruct[spec.Construct] = spec
			}
		}
	}

	specs := make([]constructSpec, 0, len(latestByConstruct))
	for _, spec := range latestByConstruct {
		specs = append(specs, spec)
	}
	sort.Slice(specs, func(i, j int) bool {
		if specs[i].Construct != specs[j].Construct {
			return specs[i].Construct < specs[j].Construct
		}
		return compareAPIVersions(specs[i].Version, specs[j].Version) < 0
	})

	for _, spec := range specs {
		if err := fn(spec); err != nil {
			return err
		}
	}

	return nil
}

// Audit runs the full schema design validation across all constructs in the
// repository. It returns blocking and advisory violations.
func Audit(opts AuditOptions) AuditResult {
	result := AuditResult{}
	modelsDir := filepath.Join(opts.RootDir, "models")
	baselinePath := filepath.Join(opts.RootDir, "build", "validate-schemas.advisory-baseline.txt")

	// Load advisory baseline.
	var baseline map[string]bool
	if opts.Warn && !opts.NoBaseline {
		baseline = loadAdvisoryBaseline(baselinePath)
	} else {
		baseline = make(map[string]bool)
	}

	// Detect git baseline for enum comparison.
	enumBaselineRef := detectEnumBaselineRef(opts.RootDir)

	// Cross-construct fingerprints for Rule 29.
	fingerprints := make(map[string][]schemaLocation)

	// Cross-file sibling-endpoint parameter parity accumulator for Rule 46.
	parity := &parityAccumulator{}
	// operationId occurrences for Rule 53, keyed by operationId value.
	operationIDs := make(map[string][]operationIDLocation)
	// Malformed API specs get a blocking Rule 12 finding here. Exclude those
	// same paths from the separate MCP scan to avoid a duplicate, out-of-scope
	// Rule 48 finding for a parse failure.
	malformedAPIPaths := make(map[string]struct{})

	// Walk audit construct specs (issue #730). Errors are intentionally ignored:
	// Audit returns AuditResult, not error, and individual load failures
	// are reported as blocking violations inside auditAPISpec.
	_ = walkAuditConstructSpecs(opts.RootDir, func(spec constructSpec) error {
		if spec.LoadErr != nil {
			// A malformed API spec has unknown deprecation status. Keep its
			// blocking load violation (Rule 12) without treating its construct
			// files as active. Independently loadable entity files receive only
			// the approved blocking entity rules; template rules are out of scope.
			malformedAPIPaths[spec.RelativePath] = struct{}{}
			auditEntitySchemas(spec.ConstructDir, opts, baseline, &result, true)
			auditAPISpec(spec.APIYMLPath, spec.ConstructDir, opts, baseline, &result,
				fingerprints, enumBaselineRef, nil, spec.LoadErr, spec.LoadErrIsRef, false)
			return nil
		}

		// Validate entity schemas (*.yaml, not api.yml).
		auditEntitySchemas(spec.ConstructDir, opts, baseline, &result, spec.Deprecated)

		// Validate template files (Rule 18, 34).
		auditTemplateFiles(spec.ConstructDir, spec.Construct, opts, baseline, &result, spec.Deprecated)

		// Validate api.yml if it exists. spec.Doc is nil when load failed;
		// auditAPISpec handles nil docs by reporting a blocking violation.
		if spec.APIExists {
			auditAPISpec(spec.APIYMLPath, spec.ConstructDir, opts, baseline, &result,
				fingerprints, enumBaselineRef, spec.Doc, nil, false, spec.Deprecated)
			// Collect Rule 46 cross-file parity candidates from this
			// api.yml. The file's version prefix (e.g. "v1beta1") defines
			// the comparison group. Skipped for deprecated constructs
			// (Rule 46 is advisory, per issue #730).
			if !spec.Deprecated && spec.Doc != nil {
				relPath := relativeToRoot(spec.APIYMLPath, opts.RootDir)
				collectParityEndpoints(relPath, spec.Version, spec.Doc, parity)
				// Rule 53: collect operationIds from the latest active,
				// loadable api.yml of each construct only. Deprecated and
				// malformed specs are excluded so the same construct's id
				// across versions cannot false-positive.
				collectOperationIDs(relPath, spec.Doc, operationIDs)
			}
		}
		return nil
	})

	// Rule 29: report cross-construct duplicates.
	for _, v := range reportDuplicateSchemas(fingerprints, opts) {
		addViolation(&result, v, baseline)
	}

	// Rule 46: cross-file sibling-endpoint parameter parity.
	for _, v := range reportParityViolations(parity, opts) {
		addViolation(&result, v, baseline)
	}

	// Rule 53: globally unique operationId across validated API specs.
	for _, v := range reportDuplicateOperationIDs(operationIDs) {
		addViolation(&result, v, baseline)
	}

	// Rule 48: x-mcp operations, in every bundled version that loads. The
	// walk above also visits malformed specs, but those are already reported
	// as blocking Rule 12 findings and excluded here to avoid a duplicate.
	auditMcpOperations(opts, baseline, &result, malformedAPIPaths)

	// Rule 22: validate helper files in models/.
	auditHelperFiles(modelsDir, opts, baseline, &result)

	return result
}

// shouldValidateVersion returns true if the version directory participates in
// schema discovery. Version selection happens per construct after discovery,
// mirroring `make schemas-versions-latest`.
func shouldValidateVersion(version string) bool {
	return strings.HasPrefix(version, "v")
}

type apiVersionParts struct {
	major int
	stage int
	minor int
	raw   string
}

func compareAPIVersions(a, b string) int {
	av := parseAPIVersion(a)
	bv := parseAPIVersion(b)
	switch {
	case av.major != bv.major:
		return av.major - bv.major
	case av.stage != bv.stage:
		return av.stage - bv.stage
	case av.minor != bv.minor:
		return av.minor - bv.minor
	case av.raw < bv.raw:
		return -1
	case av.raw > bv.raw:
		return 1
	}
	return 0
}

func parseAPIVersion(version string) apiVersionParts {
	parts := apiVersionParts{raw: version, stage: -1}
	rest := strings.TrimPrefix(version, "v")
	majorEnd := 0
	for majorEnd < len(rest) && rest[majorEnd] >= '0' && rest[majorEnd] <= '9' {
		majorEnd++
	}
	if majorEnd == 0 {
		return parts
	}
	parts.major, _ = strconv.Atoi(rest[:majorEnd])
	rest = rest[majorEnd:]

	switch {
	case strings.HasPrefix(rest, "alpha"):
		parts.stage = 0
		parts.minor, _ = strconv.Atoi(strings.TrimPrefix(rest, "alpha"))
	case strings.HasPrefix(rest, "beta"):
		parts.stage = 1
		parts.minor, _ = strconv.Atoi(strings.TrimPrefix(rest, "beta"))
	case rest == "":
		parts.stage = 2
	default:
		parts.stage = -1
	}
	return parts
}

// isDeprecatedDoc checks if a loaded api.yml has x-deprecated: true in info.
func isDeprecatedDoc(doc *openapi3.T) bool {
	if doc == nil || doc.Info == nil {
		return false
	}
	deprecated, _ := doc.Info.Extensions["x-deprecated"].(bool)
	return deprecated
}

// auditEntitySchemas validates all *.yaml entity files in a construct directory.
func auditEntitySchemas(constructDir string, opts AuditOptions,
	baseline map[string]bool, result *AuditResult, deprecated bool) {

	entries, err := os.ReadDir(constructDir)
	if err != nil {
		return
	}
	sort.Slice(entries, func(i, j int) bool {
		return entries[i].Name() < entries[j].Name()
	})

	for _, e := range entries {
		name := e.Name()
		if !strings.HasSuffix(name, ".yaml") {
			continue
		}
		if name == "api.yml" || strings.Contains(name, "_template") {
			continue
		}

		entityPath := filepath.Join(constructDir, name)
		entity, err := loadEntitySchema(entityPath)
		if err != nil || entity == nil {
			continue
		}
		relPath := relativeToRoot(entityPath, opts.RootDir)

		if deprecated {
			// Deprecated constructs: blocking rules only (issue #730).
			// Rule 1: additionalProperties: false.
			for _, v := range checkRule1(relPath, entity, opts) {
				addViolation(result, v, baseline)
			}
			// Rule 20: properties and required sections.
			for _, v := range checkRule20(relPath, entity, opts) {
				addViolation(result, v, baseline)
			}
			continue
		}

		// Rule 1: additionalProperties: false.
		for _, v := range checkRule1(relPath, entity, opts) {
			addViolation(result, v, baseline)
		}

		// Rule 20: properties and required sections.
		for _, v := range checkRule20(relPath, entity, opts) {
			addViolation(result, v, baseline)
		}

		// Rule 6: entity property casing (unconditional camelCase; no DB
		// exception under the canonical identifier-naming contract).
		for _, v := range checkRule6ForEntity(relPath, entity, opts) {
			addViolation(result, v, baseline)
		}

		// Rule 35: entity property x-go-type / x-go-type-import consistency.
		for _, v := range checkRule35ForEntity(relPath, entity, opts) {
			addViolation(result, v, baseline)
		}

		// Rule 54: soft-delete (deletedAt / deleted_at) must use core.NullTime.
		for _, v := range checkRule54ForEntity(relPath, entity, opts) {
			addViolation(result, v, baseline)
		}

		// Rules 37–41: property-constraint advisories.
		for _, v := range checkEntityPropertyConstraints(relPath, entity, opts) {
			addViolation(result, v, baseline)
		}
	}
}

// auditTemplateFiles validates template files in a construct directory.
func auditTemplateFiles(constructDir, constructName string, opts AuditOptions,
	baseline map[string]bool, result *AuditResult, deprecated bool) {

	if deprecated {
		// Deprecated constructs: Rules 18 and 34 are not in the blocking-only
		// applicable scope for deprecated constructs (issue #730).
		return
	}

	relDir := relativeToRoot(constructDir, opts.RootDir)

	// Rule 18: template files must exist.
	for _, v := range checkRule18(relDir, constructDir, constructName, opts) {
		addViolation(result, v, baseline)
	}

	// Rule 34: template value types must match schema.
	for _, v := range checkRule34(relDir, constructDir, opts) {
		addViolation(result, v, baseline)
	}
}

// auditAPISpec validates an api.yml file using kin-openapi. The doc is
// preloaded by the caller to avoid redundant file I/O — pass nil if the
// file failed to load, and this function will report it as blocking.
// When doc is nil, loadErr and loadErrIsRef (from the walker's loadSpecWithRefCheck
// call) are used to classify the failure as Rule 49 (broken $ref) or Rule 12
// (unrelated loading error) without reloading the document.
func auditAPISpec(apiYmlPath, constructDir string, opts AuditOptions,
	baseline map[string]bool, result *AuditResult,
	fingerprints map[string][]schemaLocation, enumBaselineRef string,
	doc *openapi3.T, loadErr error, loadErrIsRef bool, deprecated bool) {

	relPath := relativeToRoot(apiYmlPath, opts.RootDir)

	if doc == nil {
		// Classify the load failure: broken $ref resolution ⇒ Rule 49,
		// unrelated filesystem/YAML errors ⇒ Rule 12. The walker already
		// classified the error via loadSpecWithRefCheck; reuse it here to
		// avoid reloading the document.
		if loadErrIsRef {
			addViolation(result, Violation{
				File:       relPath,
				Message:    fmt.Sprintf("Failed to resolve $ref in api.yml: %v", loadErr),
				Severity:   SeverityBlocking,
				RuleNumber: 49,
			}, baseline)
		} else {
			msg := "Failed to load api.yml"
			if loadErr != nil {
				msg += ": " + loadErr.Error()
			}
			addViolation(result, Violation{
				File:       relPath,
				Message:    msg,
				Severity:   SeverityBlocking,
				RuleNumber: 12,
			}, baseline)
		}
		return
	}

	// Load the raw YAML doc once for rules that need $ref sibling access
	// (Rule 15/16). kin-openapi resolves $ref and discards siblings.
	rawDoc, _ := loadAPISpecRaw(apiYmlPath)

	if deprecated {
		// Deprecated constructs: blocking-only dispatch (issue #730). Only the
		// listed applicable API rules run, and only SeverityBlocking findings
		// are kept; advisory/style findings are suppressed. Scope: Rules 1–2,
		// 5, 11–17, 20, 22, 27, 49. Rule 1 (entity) and Rule 20 (entity) are
		// applied in auditEntitySchemas; Rule 22 (helper files) in
		// auditHelperFiles. Rules 18, 21, 34, 35, 48 are not added for
		// deprecated constructs. Rule 32 is retired under the canonical naming
		// contract and is not called.
		//
		// Strict mode: the filter below keeps every SeverityBlocking finding,
		// so under Strict the manual `yaml:` tag finding in Rule 27 (advisory
		// in normal mode) is promoted to blocking and is retained here by
		// design. The db/json tag findings are always blocking.
		blockingOnly := func(vs []Violation) {
			for _, v := range vs {
				if v.Severity == SeverityBlocking {
					addViolation(result, v, baseline)
				}
			}
		}
		blockingOnly(checkRule2(relPath, doc, opts))
		blockingOnly(checkRule5(relPath, doc, opts))
		blockingOnly(checkRule11(relPath, doc, opts))
		blockingOnly(checkRule12(relPath, doc, opts))
		blockingOnly(checkRule13(relPath, doc, opts))
		blockingOnly(checkRule14(relPath, doc, opts))
		// Rules 15–16: cross-construct $ref annotations.
		blockingOnly(checkRule15(relPath, rawDoc, doc, opts, true))
		blockingOnly(checkRule17(relPath, doc, opts))
		blockingOnly(checkRule27(relPath, doc, opts))
		return
	}

	// Run all API spec rules.
	ruleChecks := []func(string, *openapi3.T, AuditOptions) []Violation{
		checkRule2, checkRule3, checkRule4, checkRule5,
		checkRule6ForAPI, checkRule7, checkRule9, checkRule10,
		checkRule11, checkRule12, checkRule13, checkRule14,
		checkRule17, checkRule19, checkRule21, checkRule23,
		checkRule24, checkRule25, checkRule26, checkRule27,
		checkRule28, checkRule30, checkRule31, checkRule35,
		checkRule36,
		checkRule42, checkRule43, checkRule44,
		checkRule45ForAPI, checkRule47,
		checkRule50, checkRule51, checkRule54ForAPI,
	}

	for _, check := range ruleChecks {
		for _, v := range check(relPath, doc, opts) {
			addViolation(result, v, baseline)
		}
	}

	// Rules 15-16: cross-construct refs (raw YAML needed for $ref siblings).
	for _, v := range checkRule15(relPath, rawDoc, doc, opts, false) {
		addViolation(result, v, baseline)
	}

	// Rule 52: circular $ref detection (raw YAML needed for $ref graph).
	for _, v := range checkRule52(relPath, rawDoc, doc, opts) {
		addViolation(result, v, baseline)
	}

	// Rule 8: enum values.
	for _, v := range checkRule8(apiYmlPath, relPath, doc, opts, enumBaselineRef) {
		addViolation(result, v, baseline)
	}

	// Rule 33: pagination envelope fields.
	for _, v := range checkRule33(relPath, doc, opts) {
		addViolation(result, v, baseline)
	}

	// Rules 37-41: property constraints.
	for _, v := range checkPropertyConstraints(relPath, doc, opts) {
		addViolation(result, v, baseline)
	}

	// Rule 29: collect fingerprints.
	collectSchemaFingerprints(relPath, doc, fingerprints)
}

// auditHelperFiles validates *_helper.go files in the models directory.
func auditHelperFiles(modelsDir string, opts AuditOptions,
	baseline map[string]bool, result *AuditResult) {

	if _, err := os.Stat(modelsDir); err != nil {
		return
	}

	versionEntries, err := os.ReadDir(modelsDir)
	if err != nil {
		return
	}

	for _, vEntry := range versionEntries {
		if !vEntry.IsDir() {
			continue
		}
		versionDir := filepath.Join(modelsDir, vEntry.Name())
		pkgEntries, err := os.ReadDir(versionDir)
		if err != nil {
			continue
		}
		for _, pkgEntry := range pkgEntries {
			if !pkgEntry.IsDir() {
				continue
			}
			pkgDir := filepath.Join(versionDir, pkgEntry.Name())
			files, err := os.ReadDir(pkgDir)
			if err != nil {
				continue
			}
			for _, f := range files {
				if strings.HasSuffix(f.Name(), "_helper.go") {
					helperPath := filepath.Join(pkgDir, f.Name())
					relPath := relativeToRoot(helperPath, opts.RootDir)
					for _, v := range checkRule22(relPath, helperPath, opts) {
						addViolation(result, v, baseline)
					}
				}
			}
		}
	}
}

// addViolation adds a violation to the result, applying baseline filtering
// for advisory violations.
func addViolation(result *AuditResult, v Violation, baseline map[string]bool) {
	if v.Severity == SeverityAdvisory {
		if isBaselined(baseline, v.File, v.Message) {
			return
		}
		result.Advisory = append(result.Advisory, v)
	} else {
		result.Blocking = append(result.Blocking, v)
	}
}

// relativeToRoot converts an absolute path to a path relative to the repo root.
func relativeToRoot(absPath, rootDir string) string {
	rel, err := filepath.Rel(rootDir, absPath)
	if err != nil {
		return absPath
	}
	return filepath.ToSlash(rel)
}

// walkAuditConstructSpecs walks through all construct specs, selecting the latest
// active version per construct and every deprecated version. This is used for
// audit-specific version selection (issue #730), where deprecated constructs receive
// blocking-only rules and active constructs receive full validation.
//
// The walk order is:
//   - Latest active version (with full validation rules)
//   - Every deprecated version (with blocking-only rules)
//   - Every malformed version (blocking Rule 12; excluded from active/deprecated selection)
func walkAuditConstructSpecs(rootDir string, fn func(constructSpec) error) error {
	constructsDir := filepath.Join(rootDir, "schemas", "constructs")

	info, err := os.Stat(constructsDir)
	if err != nil || !info.IsDir() {
		return nil
	}

	versionEntries, err := os.ReadDir(constructsDir)
	if err != nil {
		return err
	}
	sort.Slice(versionEntries, func(i, j int) bool {
		return versionEntries[i].Name() < versionEntries[j].Name()
	})

	// Collect ALL versions per construct
	allConstructs := make(map[string][]constructSpec)

	for _, vEntry := range versionEntries {
		if !vEntry.IsDir() {
			continue
		}
		version := vEntry.Name()
		if !shouldValidateVersion(version) {
			continue
		}

		versionDir := filepath.Join(constructsDir, version)
		constructEntries, err := os.ReadDir(versionDir)
		if err != nil {
			continue
		}
		sort.Slice(constructEntries, func(i, j int) bool {
			return constructEntries[i].Name() < constructEntries[j].Name()
		})

		for _, cEntry := range constructEntries {
			if !cEntry.IsDir() {
				continue
			}

			constructDir := filepath.Join(versionDir, cEntry.Name())
			apiYmlPath := filepath.Join(constructDir, "api.yml")
			if _, err := os.Stat(apiYmlPath); err != nil {
				continue
			}

			doc, loadErr, isRefErr := loadSpecWithRefCheck(apiYmlPath)
			deprecated := loadErr == nil && isDeprecatedDoc(doc)

			spec := constructSpec{
				Version:      version,
				Construct:    cEntry.Name(),
				ConstructDir: constructDir,
				APIYMLPath:   apiYmlPath,
				RelativePath: relativeToRoot(apiYmlPath, rootDir),
				APIExists:    true,
				Deprecated:   deprecated,
				Doc:          doc,
				LoadErr:      loadErr,
				LoadErrIsRef: isRefErr,
			}

			allConstructs[spec.Construct] = append(allConstructs[spec.Construct], spec)
		}
	}

	// For each construct, determine which versions to visit:
	//   - Latest active version (if any)
	//   - Every deprecated version
	// Sort construct names for deterministic output across runs.
	constructNames := make([]string, 0, len(allConstructs))
	for name := range allConstructs {
		constructNames = append(constructNames, name)
	}
	sort.Slice(constructNames, func(i, j int) bool {
		return constructNames[i] < constructNames[j]
	})

	for _, constructName := range constructNames {
		versions := allConstructs[constructName]

		// Sort by version descending so latest comes first
		sort.Slice(versions, func(i, j int) bool {
			return compareAPIVersions(versions[i].Version, versions[j].Version) > 0
		})

		latestActive := ""
		var deprecatedVersions []constructSpec
		var malformedVersions []constructSpec
		for _, v := range versions {
			if v.LoadErr != nil {
				malformedVersions = append(malformedVersions, v)
				continue
			}
			if !v.Deprecated && latestActive == "" {
				latestActive = v.Version
			}
			if v.Deprecated {
				deprecatedVersions = append(deprecatedVersions, v)
			}
		}

		// Visit latest active version (with full rules)
		if latestActive != "" {
			for _, v := range versions {
				if v.Version == latestActive {
					if err := fn(v); err != nil {
						return err
					}
				}
			}
		}

		// Visit every deprecated version (with blocking-only rules)
		for _, dv := range deprecatedVersions {
			if err := fn(dv); err != nil {
				return err
			}
		}

		// Malformed specs are still visited so Audit can report Rule 12, but
		// they do not participate in active/deprecated version selection.
		for _, malformed := range malformedVersions {
			if err := fn(malformed); err != nil {
				return err
			}
		}
	}

	return nil
}

// This file uses openapi3.T directly via the import above.
