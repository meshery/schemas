// Command validate-schemas runs schema design validation on the
// meshery/schemas repository. It replaces the JavaScript validator
// (build/validate-schemas.js) with a Go implementation using kin-openapi.
//
// Usage:
//
//	go run ./cmd/validate-schemas                                    # blocking violations only
//	go run ./cmd/validate-schemas --warn                             # include advisory warnings
//	go run ./cmd/validate-schemas --warn-fail                        # fail on unbaselined advisories
//	go run ./cmd/validate-schemas --warn --no-baseline               # full advisory backlog
//	go run ./cmd/validate-schemas --warn --no-baseline --style-debt  # include legacy style debt
//	go run ./cmd/validate-schemas --warn --no-baseline --rule 37,38  # report only these rules
//	go run ./cmd/validate-schemas --strict-consistency --style-debt --contract-debt  # fail on all debt
//	go run ./cmd/validate-schemas --warn --no-baseline --format=json # findings as one JSON document on stdout
package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"

	"github.com/meshery/schemas/validation"
)

func main() {
	warn := flag.Bool("warn", false, "Include advisory warnings in output (exit 0)")
	warnFail := flag.Bool("warn-fail", false, "Include advisory warnings and exit non-zero on unbaselined advisories (takes precedence over --warn)")
	noBaseline := flag.Bool("no-baseline", false, "Ignore advisory baseline file")
	styleDebt := flag.Bool("style-debt", false, "Include legacy style debt")
	contractDebt := flag.Bool("contract-debt", false, "Include legacy contract debt")
	strict := flag.Bool("strict-consistency", false, "Fail on all style/design/contract debt")

	// Accept legacy flag aliases — bound to the same variables as their canonical counterparts.
	flag.BoolVar(styleDebt, "legacy-style", false, "Alias for --style-debt")
	flag.BoolVar(contractDebt, "compat-debt", false, "Alias for --contract-debt")
	flag.BoolVar(strict, "strict-debt", false, "Alias for --strict-consistency")

	var rules []int
	flag.Func("rule", "Report only these rule numbers, comma-separated (exit status reflects only them)", func(value string) error {
		parsed, err := parseRules(value)
		rules = append(rules, parsed...)
		return err
	})

	format := formatText
	flag.Func("format", "Output format: text (default) or json. json writes one document with blocking and advisory arrays to stdout", func(value string) error {
		parsed, err := parseFormat(value)
		format = parsed
		return err
	})

	flag.Parse()

	// Resolve repository root by walking up from the current working
	// directory looking for go.mod. This means validate-schemas must be
	// run from within the repository tree.
	rootDir, err := findRepoRoot()
	if err != nil {
		fmt.Fprintf(os.Stderr, "error: could not find repository root: %v\n", err)
		os.Exit(1)
	}

	warnEnabled := *warn || *warnFail

	opts := validation.AuditOptions{
		RootDir:      rootDir,
		Strict:       *strict,
		Warn:         warnEnabled,
		NoBaseline:   *noBaseline,
		StyleDebt:    *styleDebt,
		ContractDebt: *contractDebt,
	}

	result := filterRules(validation.Audit(opts), rules)
	scope := ruleScope(rules)

	if format == formatJSON {
		if err := writeJSON(os.Stdout, result, warnEnabled); err != nil {
			fmt.Fprintf(os.Stderr, "error: could not write JSON output: %v\n", err)
			os.Exit(1)
		}
		os.Exit(exitCode(*warn, *warnFail, result))
	}

	// Report blocking violations.
	if result.HasBlocking() {
		fmt.Fprintf(os.Stderr, "\nvalidate-schemas: %d blocking violation(s) found:\n\n",
			len(result.Blocking))
		for _, v := range result.Blocking {
			fmt.Fprintf(os.Stderr, "%s\n\n", v)
		}
	}

	// Report advisory violations.
	if warnEnabled && len(result.Advisory) > 0 {
		fmt.Fprintf(os.Stderr, "\nvalidate-schemas: %d advisory issue(s) found:\n\n",
			len(result.Advisory))
		for _, v := range result.Advisory {
			fmt.Fprintf(os.Stderr, "%s\n\n", v)
		}
	}

	// Success messages.
	if !result.HasBlocking() {
		if warnEnabled && len(result.Advisory) == 0 {
			if *noBaseline {
				fmt.Println("✓ validate-schemas: no advisory issues found" + scope + ".")
			} else {
				fmt.Println("✓ validate-schemas: no unbaselined advisory issues found" + scope + ".")
			}
		} else if !warnEnabled {
			fmt.Println("✓ validate-schemas: no blocking violations found" + scope + ".")
		}
	}

	// Exit code.
	os.Exit(exitCode(*warn, *warnFail, result))
}

// outputFormat selects how findings are written.
type outputFormat string

const (
	formatText outputFormat = "text"
	formatJSON outputFormat = "json"
)

// parseFormat reads the --format value.
func parseFormat(value string) (outputFormat, error) {
	switch f := outputFormat(value); f {
	case formatText, formatJSON:
		return f, nil
	}
	return formatText, fmt.Errorf("unsupported format %q (supported: text, json)", value)
}

// jsonFinding is one violation in --format=json output. The keys are part of
// the CLI's output contract for scripts such as the baseline refresh in
// docs/schema-tooling.md; rename them only with that recipe.
type jsonFinding struct {
	File     string `json:"file"`
	Rule     int    `json:"rule"`
	Severity string `json:"severity"`
	Message  string `json:"message"`
}

// jsonReport is the whole --format=json document. Both arrays are always
// present, empty rather than null, so readers need no nil checks.
type jsonReport struct {
	Blocking []jsonFinding `json:"blocking"`
	Advisory []jsonFinding `json:"advisory"`
}

// writeJSON writes the findings as one JSON document. Advisory findings are
// listed only when warnings are enabled, matching what text output prints.
func writeJSON(w io.Writer, result validation.AuditResult, warnEnabled bool) error {
	report := jsonReport{
		Blocking: jsonFindings(result.Blocking),
		Advisory: []jsonFinding{},
	}
	if warnEnabled {
		report.Advisory = jsonFindings(result.Advisory)
	}
	enc := json.NewEncoder(w)
	// Messages quote schema text such as "<construct>" and "&"; keep them readable.
	enc.SetEscapeHTML(false)
	enc.SetIndent("", "  ")
	return enc.Encode(report)
}

func jsonFindings(violations []validation.Violation) []jsonFinding {
	out := make([]jsonFinding, 0, len(violations))
	for _, v := range violations {
		out = append(out, jsonFinding{
			File:     v.File,
			Rule:     v.RuleNumber,
			Severity: v.Severity.String(),
			Message:  v.Message,
		})
	}
	return out
}

// parseRules reads a comma-separated list of rule numbers.
func parseRules(value string) ([]int, error) {
	var rules []int
	for _, part := range strings.Split(value, ",") {
		n, err := strconv.Atoi(strings.TrimSpace(part))
		if err != nil || n < 1 {
			return nil, fmt.Errorf("%q is not a positive rule number", part)
		}
		rules = append(rules, n)
	}
	return rules, nil
}

// filterRules keeps only the violations of the given rules. No rules means no
// filtering.
func filterRules(result validation.AuditResult, rules []int) validation.AuditResult {
	if len(rules) == 0 {
		return result
	}
	keep := func(violations []validation.Violation) []validation.Violation {
		var out []validation.Violation
		for _, v := range violations {
			if slices.Contains(rules, v.RuleNumber) {
				out = append(out, v)
			}
		}
		return out
	}
	return validation.AuditResult{Blocking: keep(result.Blocking), Advisory: keep(result.Advisory)}
}

// ruleScope names the selected rules in a success message, so that a filtered
// run does not read as a clean full run.
func ruleScope(rules []int) string {
	if len(rules) == 0 {
		return ""
	}
	names := make([]string, len(rules))
	for i, n := range rules {
		names[i] = strconv.Itoa(n)
	}
	return " for rule(s) " + strings.Join(names, ", ")
}

// exitCode returns the process exit status for the selected mode. It is a pure
// function (no side effects, no os.Exit calls). The actual os.Exit() call is
// exclusively in main() via: os.Exit(exitCode(*warn, *warnFail, result)).
// --warn keeps its historical contract and always exits 0. --warn-fail fails on
// any blocking violation or any advisory that is not covered by the baseline. The
// default mode fails on blocking violations only.
func exitCode(warn, warnFail bool, result validation.AuditResult) int {
	if warnFail {
		if result.HasBlocking() || len(result.Advisory) > 0 {
			return 1
		}
		return 0
	}
	if warn {
		return 0
	}
	if result.HasBlocking() {
		return 1
	}
	return 0
}

// findRepoRoot walks up from the current working directory looking for go.mod.
func findRepoRoot() (string, error) {
	dir, err := os.Getwd()
	if err != nil {
		return "", err
	}

	for {
		if _, err := os.Stat(filepath.Join(dir, "go.mod")); err == nil {
			return dir, nil
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			return "", fmt.Errorf("go.mod not found in any parent directory")
		}
		dir = parent
	}
}
