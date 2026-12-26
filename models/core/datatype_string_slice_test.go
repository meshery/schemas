package core

import (
	"reflect"
	"testing"
)

// Intent (review of the LinkedIn schemas change): an activity's
// platformRefAliases is one JSON column a store must write and read back.
func TestStringSliceRoundTrip(t *testing.T) {
	in := StringSlice{"urn:li:share:7276540911925657600", "urn:li:ugcPost:7276540911925657601"}
	v, err := in.Value()
	if err != nil {
		t.Fatal(err)
	}
	const want = `["urn:li:share:7276540911925657600","urn:li:ugcPost:7276540911925657601"]`
	if v != want {
		t.Errorf("Value = %v, want %s", v, want)
	}
	for _, src := range []any{want, []byte(want)} {
		out := StringSlice{"stale"}
		if err := out.Scan(src); err != nil {
			t.Fatalf("Scan %T: %v", src, err)
		}
		if !reflect.DeepEqual(out, in) {
			t.Errorf("Scan %T = %v, want %v", src, out, in)
		}
	}
}

// SQL NULL clears a receiver reused across rows, and a nil list is written as
// JSON text rather than SQL NULL, as Map does.
func TestStringSliceNullAndNil(t *testing.T) {
	out := StringSlice{"stale"}
	if err := out.Scan(nil); err != nil || out != nil {
		t.Errorf("Scan(nil) = %v, %v; want a nil receiver", out, err)
	}
	if v, err := StringSlice(nil).Value(); err != nil || v != "null" {
		t.Errorf("nil Value = %v, %v; want the text null", v, err)
	}
	if err := out.Scan(42); err == nil {
		t.Error("Scan of an int must be refused")
	}
	out = StringSlice{"kept"}
	if err := out.Scan(`not json`); err == nil || out[0] != "kept" {
		t.Errorf("a failed Scan must leave the receiver alone: %v, %v", out, err)
	}
}
