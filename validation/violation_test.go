package validation

import "testing"

func TestViolationString(t *testing.T) {
	v := Violation{File: "api.yml", Message: "broken", RuleNumber: 37}
	if got, want := v.String(), "  api.yml [Rule 37]\n    → broken"; got != want {
		t.Errorf("String() = %q, want %q", got, want)
	}
	v.RuleNumber = 0
	if got, want := v.String(), "  api.yml\n    → broken"; got != want {
		t.Errorf("String() without a rule = %q, want %q", got, want)
	}
}
