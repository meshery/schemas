package tenant_email_template

import (
	"reflect"
	"testing"
)

func TestTenantEmailTemplateVariablesValueScanRoundTrip(t *testing.T) {
	in := TenantEmailTemplateVariables{{Name: "confirmUrl", MaxLength: 512}}
	val, err := in.Value()
	if err != nil {
		t.Fatalf("Value: %v", err)
	}
	var out TenantEmailTemplateVariables
	if err := out.Scan(val); err != nil {
		t.Fatalf("Scan: %v", err)
	}
	if !reflect.DeepEqual(in, out) {
		t.Errorf("round trip = %+v, want %+v", out, in)
	}
}

func TestTenantEmailTemplateVariablesNilIsEmptyArray(t *testing.T) {
	val, err := TenantEmailTemplateVariables(nil).Value()
	if err != nil || val != "[]" {
		t.Errorf("nil Value = %v, %v; want \"[]\", nil", val, err)
	}
}

func TestTenantEmailTemplateVariablesScanDoesNotKeepPreviousRow(t *testing.T) {
	v := TenantEmailTemplateVariables{{Name: "stale", MaxLength: 1}}
	if err := v.Scan([]byte(`[{"name":"a","maxLength":2}]`)); err != nil {
		t.Fatalf("Scan: %v", err)
	}
	if len(v) != 1 || v[0].Name != "a" {
		t.Errorf("after Scan = %+v, want only a", v)
	}
	if err := v.Scan(nil); err != nil || v != nil {
		t.Errorf("Scan(nil) = %v, %+v; want nil receiver", err, v)
	}
	if err := v.Scan(42); err == nil {
		t.Error("Scan(int) must fail")
	}
	if err := v.Scan("not json"); err == nil {
		t.Error("Scan(bad JSON) must fail")
	}
}
