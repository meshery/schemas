package validation

import (
	"path/filepath"
	"testing"
)

const organizationSMTPAPISpec = "schemas/constructs/v1beta1/organization_smtp/api.yml"

// These tests pin the contract of testOrganizationSmtpConfiguration (see
// docs/organization-smtp-test-operation.md): the two modes, the optional
// receipt fields and the declared responses. They parse the spec and assert
// structure only, never description wording.

func smtpTestDoc(t *testing.T) map[string]any {
	t.Helper()
	return loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), organizationSMTPAPISpec))
}

func TestOrganizationSmtpTestResultReceiptFieldsAreOptionalAndBounded(t *testing.T) {
	doc := smtpTestDoc(t)

	for property, maxLength := range map[string]int{"messageId": 255, "serverReply": 200} {
		value, err := lookupPath(doc, "components", "schemas", "OrganizationSmtpTestResult", "properties", property, "maxLength")
		if err != nil {
			t.Fatalf("OrganizationSmtpTestResult.%s must declare maxLength: %v", property, err)
		}
		if got, ok := value.(int); !ok || got != maxLength {
			t.Errorf("OrganizationSmtpTestResult.%s maxLength = %v, want %d", property, value, maxLength)
		}
	}

	value, err := lookupPath(doc, "components", "schemas", "OrganizationSmtpTestResult", "required")
	if err != nil {
		t.Fatalf("locating required: %v", err)
	}
	required, ok := value.([]any)
	if !ok {
		t.Fatalf("OrganizationSmtpTestResult.required is %T, want a list", value)
	}
	for _, r := range required {
		if r == "messageId" || r == "serverReply" || r == "sentTo" {
			t.Errorf("%v must stay optional so a probe result is valid", r)
		}
	}
}

func TestOrganizationSmtpTestOperationDeclaresResponses(t *testing.T) {
	doc := smtpTestDoc(t)
	op := []string{"paths", "/api/orgs/{orgId}/environments/mail-relay/connection/test", "post"}

	for _, code := range []string{"200", "400", "401", "403", "404", "429", "500"} {
		if _, err := lookupPath(doc, append(append([]string{}, op...), "responses", code)...); err != nil {
			t.Errorf("testOrganizationSmtpConfiguration must declare %s: %v", code, err)
		}
	}

}
