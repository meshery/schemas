package validation

import (
	"fmt"
	"path/filepath"
	"strings"
	"testing"
)

const organizationSMTPAPISpec = "schemas/constructs/v1beta1/organization_smtp/api.yml"

// These tests pin the contract of testOrganizationSmtpConfiguration (see
// docs/organization-smtp-test-operation.md): the two modes, the optional
// receipt fields and the presence rules stated in their descriptions. They
// parse the spec and assert structure plus a few key phrases, not whole
// sentences, so rewording stays cheap while a lost rule does not.

func smtpTestString(t *testing.T, doc map[string]any, path ...string) string {
	t.Helper()

	value, err := lookupPath(doc, path...)
	if err != nil {
		t.Fatalf("locating %s: %v", strings.Join(path, "."), err)
	}
	s, ok := value.(string)
	if !ok {
		t.Fatalf("%s is %T, want a string: %v", strings.Join(path, "."), value, fmt.Sprint(value))
	}
	return strings.ToLower(strings.Join(strings.Fields(s), " "))
}

func smtpTestDoc(t *testing.T) map[string]any {
	t.Helper()
	return loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), organizationSMTPAPISpec))
}

func requireContains(t *testing.T, what, text string, phrases ...string) {
	t.Helper()
	for _, p := range phrases {
		if !strings.Contains(text, p) {
			t.Errorf("%s must contain %q; got: %s", what, p, text)
		}
	}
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

func TestOrganizationSmtpTestResultDescriptionsStatePresenceRules(t *testing.T) {
	doc := smtpTestDoc(t)
	props := []string{"components", "schemas", "OrganizationSmtpTestResult", "properties"}
	at := func(name string) []string { return append(append([]string{}, props...), name, "description") }

	requireContains(t, "outcome description", smtpTestString(t, doc, at("outcome")...),
		"every stage that ran succeeded", "probe", "no message was sent", "connected")
	requireContains(t, "sentTo description", smtpTestString(t, doc, at("sentTo")...),
		"if and only if", "supplied `to`")
	requireContains(t, "messageId description", smtpTestString(t, doc, at("messageId")...),
		"if and only if", "supplied `to`", "domain of the configured from address")
	requireContains(t, "serverReply description", smtpTestString(t, doc, at("serverReply")...),
		"`sentto` is present", "`delivered`", "printable ascii", "200 characters", "never stored", "plain text")
}

func TestOrganizationSmtpTestRequestToSaysNothingIsSentWhenOmitted(t *testing.T) {
	doc := smtpTestDoc(t)

	to := smtpTestString(t, doc, "components", "schemas", "OrganizationSmtpTestRequest", "properties", "to", "description")
	requireContains(t, "`to` description", to, "nothing is sent")
	if strings.Contains(to, "defaults to") {
		t.Errorf("`to` must not claim a default recipient; got: %s", to)
	}
}

func TestOrganizationSmtpTestOperationDeclaresResponsesAndRecordsOnlyTheVerdict(t *testing.T) {
	doc := smtpTestDoc(t)
	op := []string{"paths", "/api/orgs/{orgId}/environments/mail-relay/connection/test", "post"}

	for _, code := range []string{"200", "400", "401", "403", "404", "429", "500"} {
		if _, err := lookupPath(doc, append(append([]string{}, op...), "responses", code)...); err != nil {
			t.Errorf("testOrganizationSmtpConfiguration must declare %s: %v", code, err)
		}
	}

	requireContains(t, "operation description",
		smtpTestString(t, doc, append(append([]string{}, op...), "description")...),
		"never switches the relay on or off", "stays `ignored`", "transport verdict")
}
