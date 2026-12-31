package main

import (
	"bytes"
	"encoding/json"
	"reflect"
	"strings"
	"testing"

	"github.com/meshery/schemas/validation"
)

func TestExitCode(t *testing.T) {
	clean := validation.AuditResult{}
	advisory := validation.AuditResult{
		Advisory: []validation.Violation{{File: "api.yml", Message: "advisory"}},
	}
	blocking := validation.AuditResult{
		Blocking: []validation.Violation{{File: "api.yml", Message: "blocking"}},
	}
	both := validation.AuditResult{
		Blocking: []validation.Violation{{File: "api.yml", Message: "blocking"}},
		Advisory: []validation.Violation{{File: "api.yml", Message: "advisory"}},
	}

	tests := []struct {
		name     string
		warn     bool
		warnFail bool
		result   validation.AuditResult
		want     int
	}{
		{name: "default clean", result: clean, want: 0},
		{name: "default blocking", result: blocking, want: 1},
		{name: "warn clean", warn: true, result: clean, want: 0},
		{name: "warn advisory", warn: true, result: advisory, want: 0},
		{name: "warn blocking stays non-failing", warn: true, result: blocking, want: 0},
		{name: "warn both stays non-failing", warn: true, result: both, want: 0},
		{name: "warn-fail clean", warnFail: true, result: clean, want: 0},
		{name: "warn-fail advisory", warnFail: true, result: advisory, want: 1},
		{name: "warn-fail blocking", warnFail: true, result: blocking, want: 1},
		{name: "warn-fail both", warnFail: true, result: both, want: 1},
		{name: "warn and warn-fail advisory", warn: true, warnFail: true, result: advisory, want: 1},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := exitCode(tt.warn, tt.warnFail, tt.result); got != tt.want {
				t.Errorf("exitCode(warn=%v, warnFail=%v) = %d, want %d", tt.warn, tt.warnFail, got, tt.want)
			}
		})
	}
}

func TestParseRules(t *testing.T) {
	got, err := parseRules("4, 37,38")
	if err != nil || !reflect.DeepEqual(got, []int{4, 37, 38}) {
		t.Errorf("parseRules = %v, %v, want [4 37 38]", got, err)
	}
	for _, value := range []string{"", "0", "-1", "abc", "1.5", "4,", "4,x"} {
		if _, err := parseRules(value); err == nil {
			t.Errorf("parseRules(%q) succeeded, want an error", value)
		}
	}
}

func TestFilterRules(t *testing.T) {
	result := validation.AuditResult{
		Blocking: []validation.Violation{{RuleNumber: 4}, {RuleNumber: 12}},
		Advisory: []validation.Violation{{RuleNumber: 37}, {RuleNumber: 38}},
	}

	if got := filterRules(result, nil); !reflect.DeepEqual(got, result) {
		t.Errorf("no rules = %v, want the result unchanged", got)
	}

	want := validation.AuditResult{
		Blocking: []validation.Violation{{RuleNumber: 4}},
		Advisory: []validation.Violation{{RuleNumber: 37}},
	}
	if got := filterRules(result, []int{4, 37}); !reflect.DeepEqual(got, want) {
		t.Errorf("rules 4,37 = %v, want %v", got, want)
	}

	// A blocking violation of an unselected rule does not fail the run.
	if got := exitCode(false, false, filterRules(result, []int{37})); got != 0 {
		t.Errorf("exit code = %d, want 0", got)
	}
}

// Issue #1549: --format accepts text and json and rejects anything else with
// an error naming the value and the supported formats.
func TestParseFormat(t *testing.T) {
	for value, want := range map[string]outputFormat{"text": formatText, "json": formatJSON} {
		if got, err := parseFormat(value); err != nil || got != want {
			t.Errorf("parseFormat(%q) = %q, %v, want %q", value, got, err, want)
		}
	}
	for _, value := range []string{"", "xml", "JSON", "yaml"} {
		_, err := parseFormat(value)
		if err == nil {
			t.Errorf("parseFormat(%q) succeeded, want an error", value)
			continue
		}
		if msg := err.Error(); !strings.Contains(msg, `"`+value+`"`) || !strings.Contains(msg, "text, json") {
			t.Errorf("parseFormat(%q) error = %q, want the value and the supported formats", value, msg)
		}
	}
}

// Issue #1549: findings serialize with file, rule, severity and message, both
// arrays are always present, and advisories appear only when warnings are on,
// as in text output.
func TestWriteJSON(t *testing.T) {
	// Taken from build/validate-schemas.advisory-baseline.txt (Rule 8). The "&"
	// must survive unescaped.
	advisory := validation.Violation{
		File:       "schemas/constructs/v1beta1/category/api.yml",
		Message:    `Schema "CategoryDefinition".name — new enum value "Security & Compliance" must be lowercase. Existing published enum values are exempt for compatibility; use "security & compliance" for new additions. See docs/casing-rules.md.`,
		Severity:   validation.SeverityAdvisory,
		RuleNumber: 8,
	}
	blocking := advisory
	blocking.Severity = validation.SeverityBlocking

	tests := []struct {
		name         string
		result       validation.AuditResult
		warnEnabled  bool
		wantBlocking int
		wantAdvisory int
	}{
		{name: "clean", result: validation.AuditResult{}, warnEnabled: true},
		{name: "advisories hidden without warn", result: validation.AuditResult{Advisory: []validation.Violation{advisory}}},
		{name: "advisories with warn", result: validation.AuditResult{Advisory: []validation.Violation{advisory}}, warnEnabled: true, wantAdvisory: 1},
		{name: "blocking", result: validation.AuditResult{Blocking: []validation.Violation{blocking}}, wantBlocking: 1},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var out bytes.Buffer
			if err := writeJSON(&out, tt.result, tt.warnEnabled); err != nil {
				t.Fatalf("writeJSON: %v", err)
			}
			var raw map[string]json.RawMessage
			if err := json.Unmarshal(out.Bytes(), &raw); err != nil {
				t.Fatalf("output is not valid JSON: %v\n%s", err, out.String())
			}
			for _, key := range []string{"blocking", "advisory"} {
				if v, ok := raw[key]; !ok || string(v) == "null" {
					t.Errorf("%q = %s, want an array", key, v)
				}
			}
			var got struct {
				Blocking []map[string]any `json:"blocking"`
				Advisory []map[string]any `json:"advisory"`
			}
			if err := json.Unmarshal(out.Bytes(), &got); err != nil {
				t.Fatal(err)
			}
			if len(got.Blocking) != tt.wantBlocking || len(got.Advisory) != tt.wantAdvisory {
				t.Fatalf("got %d blocking, %d advisory, want %d, %d", len(got.Blocking), len(got.Advisory), tt.wantBlocking, tt.wantAdvisory)
			}
			for _, f := range append(got.Blocking, got.Advisory...) {
				wantSeverity := "warning"
				if len(got.Blocking) > 0 {
					wantSeverity = "error"
				}
				want := map[string]any{"file": advisory.File, "rule": float64(8), "severity": wantSeverity, "message": advisory.Message}
				if !reflect.DeepEqual(f, want) {
					t.Errorf("finding = %v, want %v", f, want)
				}
			}
			if strings.Contains(out.String(), `\u0026`) {
				t.Errorf("output escapes \"&\": %s", out.String())
			}
		})
	}
}
