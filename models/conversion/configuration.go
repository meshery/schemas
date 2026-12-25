package conversion

import "reflect"

// CloneConfiguration recursively copies configuration maps and slices while
// preserving their concrete Go types, including scalar values and typed nils.
func CloneConfiguration(configuration map[string]interface{}) map[string]interface{} {
	return cloneConfigurationValue(reflect.ValueOf(configuration)).Interface().(map[string]interface{})
}

func cloneConfigurationValue(value reflect.Value) reflect.Value {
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
	}
	return value
}
