// Command validate-schemas runs schema design validation on the
// meshery/schemas repository.
//
// Usage:
//
//	go run ./cmd/validate-schemas                 # blocking violations only
//	go run ./cmd/validate-schemas --warn          # print advisory warnings, exit 0
//	go run ./cmd/validate-schemas --warn --baseline  # hide baselined advisories
//	go run ./cmd/validate-schemas --warn --rule 37,38  # report only these rules
//	go run ./cmd/validate-schemas --strict        # fail on every advisory issue
//
// --strict cannot be combined with --warn. --baseline requires --warn.
package main

import (
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"

	"github.com/meshery/schemas/validation"
)

func main() {
	warn := flag.Bool("warn", false, "Print advisory warnings and exit 0")
	baseline := flag.Bool("baseline", false, "Hide advisory issues listed in the baseline file")
	strict := flag.Bool("strict", false, "Promote every advisory issue to a blocking error")

	var rules []int
	flag.Func("rule", "Report only these rule numbers, comma-separated (exit status reflects only them)", func(value string) error {
		parsed, err := parseRules(value)
		rules = append(rules, parsed...)
		return err
	})

	flag.Parse()

	if *strict && *warn {
		fmt.Fprintln(os.Stderr, "error: --strict and --warn cannot be used together")
		os.Exit(2)
	}
	if *baseline && !*warn {
		fmt.Fprintln(os.Stderr, "error: --baseline requires --warn")
		os.Exit(2)
	}

	// Resolve repository root by walking up from the current working
	// directory looking for go.mod. This means validate-schemas must be
	// run from within the repository tree.
	rootDir, err := findRepoRoot()
	if err != nil {
		fmt.Fprintf(os.Stderr, "error: could not find repository root: %v\n", err)
		os.Exit(1)
	}

	opts := validation.AuditOptions{
		RootDir:  rootDir,
		Strict:   *strict,
		Warn:     *warn,
		Baseline: *baseline,
	}

	result := filterRules(validation.Audit(opts), rules)
	scope := ruleScope(rules)

	// Report blocking violations.
	if result.HasBlocking() {
		fmt.Fprintf(os.Stderr, "\nvalidate-schemas: %d blocking violation(s) found:\n\n",
			len(result.Blocking))
		for _, v := range result.Blocking {
			fmt.Fprintf(os.Stderr, "%s\n\n", v)
		}
	}

	// Report advisory violations.
	if *warn && len(result.Advisory) > 0 {
		fmt.Fprintf(os.Stderr, "\nvalidate-schemas: %d advisory issue(s) found:\n\n",
			len(result.Advisory))
		for _, v := range result.Advisory {
			fmt.Fprintf(os.Stderr, "%s\n\n", v)
		}
	}

	// Success messages.
	if !result.HasBlocking() {
		if *warn && len(result.Advisory) == 0 {
			if *baseline {
				fmt.Println("✓ validate-schemas: no unbaselined advisory issues found" + scope + ".")
			} else {
				fmt.Println("✓ validate-schemas: no advisory issues found" + scope + ".")
			}
		} else if !*warn {
			fmt.Println("✓ validate-schemas: no blocking violations found" + scope + ".")
		}
	}

	// Exit code.
	os.Exit(exitCode(*warn, result))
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
// exclusively in main() via: os.Exit(exitCode(*warn, result)).
// --warn always exits 0. The default and --strict modes fail on blocking
// violations (under --strict, advisories are promoted to blocking).
func exitCode(warn bool, result validation.AuditResult) int {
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
