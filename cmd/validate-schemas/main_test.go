package main

import (
	"reflect"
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
