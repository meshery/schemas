package conversion

import (
	"reflect"

	"k8s.io/apimachinery/pkg/api/resource"
)

// CloneConfiguration copies configuration values and preserves their
// concrete Go types, including typed nils. It recurses into exported struct
// fields and uses resource.Quantity.DeepCopy for Kubernetes quantities.
func CloneConfiguration(configuration map[string]interface{}) map[string]interface{} {
	return cloneConfigurationValue(reflect.ValueOf(configuration)).Interface().(map[string]interface{})
}

func cloneConfigurationValue(value reflect.Value) reflect.Value {
	if value.CanInterface() {
		if quantity, ok := value.Interface().(resource.Quantity); ok {
			return reflect.ValueOf(quantity.DeepCopy())
		}
	}
	switch value.Kind() {
	case reflect.Interface:
		if !value.IsNil() {
			return cloneConfigurationValue(value.Elem())
		}
	case reflect.Map:
		if !value.IsNil() {
			clone := reflect.MakeMapWithSize(value.Type(), value.Len())
			entries := value.MapRange()
			for entries.Next() {
				clone.SetMapIndex(entries.Key(), cloneConfigurationValue(entries.Value()))
			}
			return clone
		}
	case reflect.Slice:
		if !value.IsNil() {
			clone := reflect.MakeSlice(value.Type(), value.Len(), value.Len())
			for i := 0; i < value.Len(); i++ {
				clone.Index(i).Set(cloneConfigurationValue(value.Index(i)))
			}
			return clone
		}
	case reflect.Array:
		clone := reflect.New(value.Type()).Elem()
		for i := 0; i < value.Len(); i++ {
			clone.Index(i).Set(cloneConfigurationValue(value.Index(i)))
		}
		return clone
	case reflect.Struct:
		clone := reflect.New(value.Type()).Elem()
		clone.Set(value)
		for i := 0; i < value.NumField(); i++ {
			if value.Type().Field(i).IsExported() {
				clone.Field(i).Set(cloneConfigurationValue(value.Field(i)))
			}
		}
		return clone
	case reflect.Pointer:
		if !value.IsNil() {
			clone := reflect.New(value.Type().Elem()).Convert(value.Type())
			clone.Elem().Set(cloneConfigurationValue(value.Elem()))
			return clone
		}
	}
	return value
}
