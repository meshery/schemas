package validation

import (
	"fmt"
	"path/filepath"
	"reflect"
	"sort"
	"testing"
)

// The account sign-up contract (docs/account-signup-contract.md): four
// unauthenticated operations, no MCP exposure, a stable error-code enum, and
// 429 on every operation.

const accountSignupAPI = "schemas/constructs/v1beta3/account_signup/api.yml"

// accountSignupErrorCodes pins the AccountSignupError.code enum. Adding or
// removing a code is a contract change: update this list, the contract doc and
// every consumer in the same change.
var accountSignupErrorCodes = []string{
	"email_in_use",
	"invalid_request",
	"password_rejected",
	"proof_of_work_expired",
	"proof_of_work_invalid",
	"proof_of_work_reused",
	"resend_limit_reached",
	"signup_completed",
	"signup_expired",
	"signup_in_progress",
	"signup_not_found",
	"signup_rejected",
	"signup_unavailable",
	"signup_verified_elsewhere",
	"upstream_unavailable",
	"verification_code_expired",
	"verification_code_invalid",
	"verification_locked",
}

// accountSignupOperations maps operationId to the status codes it must answer.
var accountSignupOperations = map[string][]string{
	"createAccountSignupChallenge": {"201", "429", "500", "503"},
	"createAccountSignup":          {"202", "400", "403", "409", "422", "429", "500", "502", "503"},
	"verifyAccountSignup":          {"201", "202", "400", "404", "409", "410", "422", "429", "500", "502", "503"},
	"resendAccountSignupCode":      {"202", "400", "404", "409", "410", "429", "500", "502", "503"},
}

func TestAccountSignupOperations(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), accountSignupAPI))
	paths, _ := mustValue(doc, "paths").(map[string]any)
	seen := map[string]bool{}
	for path, item := range paths {
		for _, method := range []string{"get", "post", "put", "patch", "delete"} {
			op, ok := mappingValue(item, method)
			if !ok {
				continue
			}
			id := fmt.Sprint(mustValue(op, "operationId"))
			seen[id] = true
			want, known := accountSignupOperations[id]
			if !known {
				t.Errorf("%s %s (%s): unexpected operation; the construct has exactly four", method, path, id)
				continue
			}
			if method != "post" {
				t.Errorf("%s: method = %s, want post (there is no GET)", id, method)
			}
			// Public: the operation overrides the file-level jwt requirement.
			sec, ok := mustValue(op, "security").([]any)
			if !ok || len(sec) != 0 {
				t.Errorf("%s: security = %v, want an empty list (unauthenticated)", id, mustValue(op, "security"))
			}
			if _, has := mappingValue(op, "x-mcp"); has {
				t.Errorf("%s: carries x-mcp; the caller is unauthenticated and the act is human-consequential", id)
			}
			internal := fmt.Sprint(mustValue(op, "x-internal"))
			if internal != "[cloud]" {
				t.Errorf("%s: x-internal = %s, want [cloud]", id, internal)
			}
			responses := mustLookup(t, op, "responses")
			for _, code := range want {
				if _, ok := mappingValue(responses, code); !ok {
					t.Errorf("%s: missing %s response", id, code)
				}
			}
			if got := len(responses.(map[string]any)); got != len(want) {
				t.Errorf("%s: declares %d responses, want exactly %d", id, got, len(want))
			}
			// Every non-error answer must not be cached.
			for _, code := range want {
				if code[0] != '2' {
					continue
				}
				resp, _ := mappingValue(responses, code)
				headers, _ := mappingValue(resp, "headers")
				cc, _ := mappingValue(headers, "Cache-Control")
				if got := mustValue(cc, "$ref"); got != "#/components/headers/CacheControlNoStore" {
					t.Errorf("%s %s: Cache-Control $ref = %v, want the no-store header", id, code, got)
				}
			}
		}
	}
	for id := range accountSignupOperations {
		if !seen[id] {
			t.Errorf("operation %s not found in %s", id, accountSignupAPI)
		}
	}
}

func TestAccountSignupVerifyAcceptedDeclaresRetryAfter(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), accountSignupAPI))
	hdr := mustLookup(t, doc, "paths", "/api/identity/signups/{signupId}/verify", "post",
		"responses", "202", "headers", "Retry-After")
	if got := mustValue(hdr, "required"); got != true {
		t.Errorf("verify 202 Retry-After required = %v, want true", got)
	}
	schema := mustValue(hdr, "schema")
	if got := mustValue(schema, "type"); got != "integer" {
		t.Errorf("verify 202 Retry-After type = %v, want integer", got)
	}
}

func TestAccountSignupErrorCodeEnum(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), accountSignupAPI))
	schema := mustLookup(t, doc, "components", "schemas", "AccountSignupError")
	if got := mustValue(schema, "additionalProperties"); got != false {
		t.Errorf("AccountSignupError additionalProperties = %v, want false", got)
	}
	enum, _ := mustLookup(t, schema, "properties", "code", "enum").([]any)
	got := make([]string, 0, len(enum))
	for _, v := range enum {
		got = append(got, fmt.Sprint(v))
	}
	sort.Strings(got)
	want := append([]string(nil), accountSignupErrorCodes...)
	sort.Strings(want)
	if !reflect.DeepEqual(got, want) {
		t.Errorf("AccountSignupError.code enum = %v, want %v", got, want)
	}
	required, _ := mustValue(schema, "required").([]any)
	if fmt.Sprint(required) != "[code message]" {
		t.Errorf("AccountSignupError required = %v, want [code message]", required)
	}
}

func TestAccountSignupPayloadsAreStrictAndRequired(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), accountSignupAPI))
	wantRequired := map[string]string{
		"AccountSignupPayload":             "[email firstName lastName password clientName codeChallenge codeChallengeMethod proofOfWork]",
		"AccountSignupProofOfWork":         "[challenge solution]",
		"AccountSignupVerificationPayload": "[code codeVerifier]",
		"AccountSignupResendPayload":       "[codeVerifier]",
	}
	for name, want := range wantRequired {
		schema := mustLookup(t, doc, "components", "schemas", name)
		if got := mustValue(schema, "additionalProperties"); got != false {
			t.Errorf("%s additionalProperties = %v, want false", name, got)
		}
		if got := fmt.Sprint(mustValue(schema, "required")); got != want {
			t.Errorf("%s required = %s, want %s", name, got, want)
		}
	}
}

// No component may reuse a name from v1beta3/invitation's Signup* schemas.
func TestAccountSignupComponentNamesArePrefixed(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), accountSignupAPI))
	schemas, _ := mustLookup(t, doc, "components", "schemas").(map[string]any)
	for name := range schemas {
		if len(name) < len("AccountSignup") || name[:len("AccountSignup")] != "AccountSignup" {
			t.Errorf("component schema %q must be prefixed AccountSignup", name)
		}
	}
}
