package validation

// Severity classification.
//
// Style, design, and contract issues are advisory warnings unless --strict
// promotes every one of them to a blocking error. There is no separate
// style-debt or contract-debt switch.

// classifyStyleIssue determines the severity for naming convention issues
// (Rules 3, 4, 6, 7, 8, 9, 10, 19).
func classifyStyleIssue(opts AuditOptions) *Severity {
	if opts.Strict {
		s := SeverityBlocking
		return &s
	}
	s := SeverityAdvisory
	return &s
}

// classifyDesignIssue determines the severity for API design pattern issues
// (Rules 23, 24, 25, 26, 30, 31, 36, 37, 50, 51).
func classifyDesignIssue(opts AuditOptions) Severity {
	if opts.Strict {
		return SeverityBlocking
	}
	return SeverityAdvisory
}

// classifyContractIssue determines the severity for published API contract
// issues (Rules 28, 29).
func classifyContractIssue(opts AuditOptions) *Severity {
	if opts.Strict {
		s := SeverityBlocking
		return &s
	}
	s := SeverityAdvisory
	return &s
}
