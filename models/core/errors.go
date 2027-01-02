package core

import "errors"

// ErrComponentSkipped is returned by ComponentDefinition.Create when it stores
// nothing because the component has an empty schema and is not an annotation.
// It reports a skip, not a failure: callers match it with errors.Is to leave
// the component out of their count of registered components without treating
// the registration as broken. Every schema version of ComponentDefinition
// returns this same value.
var ErrComponentSkipped = errors.New("component has no schema and is not an annotation; not registered")
