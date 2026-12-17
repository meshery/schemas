package validation

import (
	"path/filepath"
	"strings"
	"testing"
)

// Meshery Cloud's authentication middleware answers 401 with the MeshKit JSON
// error body, so a Cloud operation behind it declares MeshkitError401. These are
// the Cloud operations whose 401 is something else, or that Cloud does not
// answer behind that middleware, with why. Remove an entry when the operation
// starts sending the MeshKit body.
var cloudUnauthorizedExceptions = map[string]string{
	// A refused X-Client-Key is answered {"message"}.
	"submitAnonymousSupportRequest": "client key",
	"submitFailureDiagnostic":       "client key",

	// Protocol endpoints with their own bodies.
	"exchangeNativeAuthorizationCode": "{code, message}",
	"introspectToken":                 "plain text",

	// Readable without signing in, so the middleware never refuses them.
	"getAcademyContent":        "public",
	"getAcademyCurricula":      "public",
	"getAvailableBadges":       "public",
	"getCatalogContentClasses": "public",
	"getCertificateById":       "public",
	"getFilter":                "public",
	"getFilterFile":            "public",
	"getMeshModelModels":       "public",
	"getOrg":                   "public",
	"getOrgByDomain":           "public",
	"getOrgPreferences":        "public",
	"getPattern":               "public",
	"getUserProfileById":       "public",
	"getUsers":                 "public",

	// Under /user/, which Cloud's UI page rewrite answers before the route does.
	"deleteSchedule": "shadowed",
	"getSchedule":    "shadowed",
	"getSchedules":   "shadowed",
	"upsertSchedule": "shadowed",

	// Declared here, but Cloud registers no route for this method and path.
	"bulkDeleteEvents":              "no route",
	"deleteConnectionDefinition":    "no route",
	"deleteFilters":                 "no route",
	"deleteOauthConsent":            "no route",
	"getAccountDeletionEligibility": "no route",
	"getAcademyCurriculaById":       "no route",
	"getCommunityGuideCandidates":   "no route",
	"getConnectionDefinition":       "no route",
	"getGithubAppInstallation":      "no route",
	"getOauthConsents":              "no route",
	"getTeamUsers":                  "no route",
	"handleSubscriptionWebhook":     "no route",
	"importDesign":                  "no route",
	"listConnectionDefinitions":     "no route",
	"registerConnectionDefinition":  "no route",
	"removeTeamFromOrg":             "no route",
	"submitSupportRequest":          "no route",
	"transferCredentialOwnership":   "no route",
	"updateConnectionDefinition":    "no route",
	"updateFilter":                  "no route",
	"updatePerformanceProfile":      "no route",
}

func TestCloudOperationsDeclareTheUnauthorizedBodyCloudSends(t *testing.T) {
	root := repoRootDir(t)
	files, err := filepath.Glob(filepath.Join(root, "schemas", "constructs", "*", "*", "api.yml"))
	if err != nil {
		t.Fatal(err)
	}

	type declaration struct {
		operationID string
		meshkit     bool
		owner       bool // carries x-supersedes, so it wins the route in the bundle
	}
	routes := map[string]declaration{}
	for _, file := range files {
		spec, err := loadAPISpec(file)
		if err != nil {
			t.Fatalf("load %s: %v", file, err)
		}
		// The bundle drops deprecated and superseded constructs.
		if isDeprecatedDoc(spec) || spec.Info.Extensions["x-superseded-by"] != nil || spec.Paths == nil {
			continue
		}
		for path, item := range spec.Paths.Map() {
			for method, op := range item.Operations() {
				internal, _ := op.Extensions["x-internal"].([]any)
				cloud := false
				for _, target := range internal {
					cloud = cloud || target == "cloud"
				}
				response := op.Responses.Value("401")
				if !cloud || response == nil {
					continue
				}
				declared := declaration{operationID: op.OperationID, owner: op.Extensions["x-supersedes"] != nil}
				if response.Value != nil {
					media := response.Value.Content.Get("application/json")
					declared.meshkit = len(response.Value.Content) == 1 && media != nil &&
						media.Schema != nil && strings.HasSuffix(media.Schema.Ref, "/schemas/MeshkitError")
				}
				route := method + " " + path
				if current, seen := routes[route]; !seen || declared.owner && !current.owner {
					routes[route] = declared
				}
			}
		}
	}

	excepted := map[string]bool{}
	for route, declared := range routes {
		_, exception := cloudUnauthorizedExceptions[declared.operationID]
		excepted[declared.operationID] = excepted[declared.operationID] || exception
		switch {
		case !declared.meshkit && !exception:
			t.Errorf("%s (%s) does not declare MeshkitError401; reference it, or list the operation with the reason", declared.operationID, route)
		case declared.meshkit && exception:
			t.Errorf("%s (%s) declares MeshkitError401 and is still listed as an exception", declared.operationID, route)
		}
	}
	for operationID := range cloudUnauthorizedExceptions {
		if !excepted[operationID] {
			t.Errorf("%s is listed as an exception but no Cloud operation declaring a 401 has that ID", operationID)
		}
	}
}
