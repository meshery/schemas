// Command validate-schemas runs schema design validation on the
// meshery/schemas repository.
//
// Usage:
//
//	go run ./cmd/validate-schemas                 # blocking violations only
//	go run ./cmd/validate-schemas --warn          # print advisory warnings, exit 0
//	go run ./cmd/validate-schemas --warn --baseline  # hide baselined advisories
//	go run ./cmd/validate-schemas --strict        # fail on every advisory issue
//
// --strict cannot be combined with --warn. --baseline requires --warn.
package main

import (
	"flag"
	"fmt"
	"os"
	"path/filepath"

	"github.com/meshery/schemas/validation"
)

func main() {
	warn := flag.Bool("warn", false, "Print advisory warnings and exit 0")
	baseline := flag.Bool("baseline", false, "Hide advisory issues listed in the baseline file")
	strict := flag.Bool("strict", false, "Promote every advisory issue to a blocking error")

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

	result := validation.Audit(opts)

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
				fmt.Println("✓ validate-schemas: no unbaselined advisory issues found.")
			} else {
				fmt.Println("✓ validate-schemas: no advisory issues found.")
			}
		} else if !*warn {
			fmt.Println("✓ validate-schemas: no blocking violations found.")
		}
	}

	// Exit code.
	os.Exit(exitCode(*warn, result))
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
