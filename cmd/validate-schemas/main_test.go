package main

import (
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
		name   string
		warn   bool
		result validation.AuditResult
		want   int
	}{
		{name: "default clean", result: clean, want: 0},
		{name: "default advisory", result: advisory, want: 0},
		{name: "default blocking", result: blocking, want: 1},
		{name: "warn clean", warn: true, result: clean, want: 0},
		{name: "warn advisory", warn: true, result: advisory, want: 0},
		{name: "warn blocking stays non-failing", warn: true, result: blocking, want: 0},
		{name: "warn both stays non-failing", warn: true, result: both, want: 0},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := exitCode(tt.warn, tt.result); got != tt.want {
				t.Errorf("exitCode(warn=%v) = %d, want %d", tt.warn, got, tt.want)
			}
		})
	}
}
