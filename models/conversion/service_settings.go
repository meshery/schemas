package conversion

import (
	"github.com/meshery/meshkit/utils"
	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/pkg/errors"
)

// ConfigurationFromService copies legacy settings into component configuration.
// It preserves other settings.metadata keys and merges top-level service labels
// and annotations by key. A top-level value wins for the same key, and a
// nonempty top-level namespace wins over settings.metadata.namespace.
// In YAML or JSON, settings.metadata and its labels and annotations fields
// must be objects when present. Retained label and annotation entries must be
// strings. A retained null label or annotation value is also rejected.
// The namespace in settings.metadata must be a string when present unless
// a nonempty top-level namespace replaces it.
func ConfigurationFromService(service *v1alpha2.Service) (map[string]interface{}, error) {
	configuration := CloneConfiguration(service.Settings)
	if configuration == nil {
		configuration = make(map[string]interface{})
	}
	metadata, err := castMetadataField[map[string]interface{}](configuration, "metadata")
	if err != nil {
		return nil, errors.Wrap(err, "unable to extract service settings metadata")
	}
	if metadata == nil {
		metadata = make(map[string]interface{})
	}

	// Keep merged maps in the JSON-decoded shape.
	for key, values := range map[string]map[string]string{"labels": service.Labels, "annotations": service.Annotations} {
		existing, err := metadataStringMap(metadata, key, values)
		if err != nil {
			return nil, errors.Wrapf(err, "unable to extract service settings metadata.%s", key)
		}
		if values == nil {
			continue
		}
		merged := make(map[string]interface{}, len(existing)+len(values))
		for label, value := range existing {
			merged[label] = value
		}
		for label, value := range values {
			merged[label] = value
		}
		metadata[key] = merged
	}
	if service.Namespace != "" {
		metadata["namespace"] = service.Namespace
	} else if _, err := castMetadataField[string](metadata, "namespace"); err != nil {
		return nil, errors.Wrap(err, "unable to extract service settings metadata.namespace")
	}
	configuration["metadata"] = metadata
	return configuration, nil
}

// ConfigurationToService copies component configuration into legacy settings.
// It promotes nonempty labels, annotations, and namespace to top-level service
// fields and removes those promoted values from settings.metadata.
// A typed nil configuration.metadata map becomes an empty settings.metadata
// object on export so it can be imported again.
// Explicit empty maps and an empty namespace stay in settings.metadata
// because serialization omits their empty top-level fields. The top-level empty
// maps are writable and independent of the retained maps. For a typed nil
// map[string]interface{} used as labels or annotations, export creates a writable
// top-level map and omits that key from settings.metadata. Other metadata keys
// stay in settings. Malformed metadata, labels, annotations, or namespace,
// including explicit YAML or JSON null, causes a conversion error.
func ConfigurationToService(configuration map[string]interface{}, service *v1alpha2.Service) error {
	settings := CloneConfiguration(configuration)
	metadata, err := castMetadataField[map[string]interface{}](settings, "metadata")
	if err != nil {
		return errors.Wrap(err, "unable to extract configuration metdata (labels/annotations)")
	}

	labels, err := metadataStringMap(metadata, "labels", nil)
	if err != nil {
		return errors.Wrap(err, "unable to extract metdata.labels")
	}

	annotations, err := metadataStringMap(metadata, "annotations", nil)
	if err != nil {
		return errors.Wrap(err, "unable to extract metdata.annotations")
	}

	namespace, err := castMetadataField[string](metadata, "namespace")
	if err != nil {
		return errors.Wrap(err, "unable to extract metdata.namespace")
	}

	rawLabels, decodedLabels := metadata["labels"].(map[string]interface{})
	rawAnnotations, decodedAnnotations := metadata["annotations"].(map[string]interface{})

	if labels != nil && len(labels) == 0 {
		if _, typed := metadata["labels"].(map[string]string); typed {
			labels = make(map[string]string)
		}
	} else {
		delete(metadata, "labels")
	}
	if annotations != nil && len(annotations) == 0 {
		if _, typed := metadata["annotations"].(map[string]string); typed {
			annotations = make(map[string]string)
		}
	} else {
		delete(metadata, "annotations")
	}
	if metadata["namespace"] == nil || namespace != "" {
		delete(metadata, "namespace")
	}
	if decodedLabels && rawLabels == nil {
		labels = make(map[string]string)
	}
	if decodedAnnotations && rawAnnotations == nil {
		annotations = make(map[string]string)
	}
	service.Labels = labels
	service.Annotations = annotations
	service.Namespace = namespace
	// A typed nil metadata map would otherwise serialize as explicit null.
	if _, present := settings["metadata"]; present && metadata == nil {
		settings["metadata"] = map[string]interface{}{}
	}
	service.Settings = settings
	return nil
}

// CastIfPresent casts value to T. An absent (nil) value yields the zero value of
// T; a value of any other type is still an error.
//
// Values that already have type T are returned directly, because utils.Cast
// rejects empty ones such as "" and nil slices.
func CastIfPresent[T any](value interface{}) (T, error) {
	if value == nil {
		var zero T
		return zero, nil
	}
	if typed, ok := value.(T); ok {
		return typed, nil
	}
	return utils.Cast[T](value)
}

// toStringMap reads typed and decoded maps. An absent value yields a nil map.
func toStringMap(value interface{}, overrides map[string]string) (map[string]string, error) {
	generic, ok := value.(map[string]interface{})
	if !ok {
		return CastIfPresent[map[string]string](value)
	}
	if generic == nil {
		return nil, nil
	}
	result := make(map[string]string, len(generic))
	for key, item := range generic {
		if _, replaced := overrides[key]; replaced {
			continue
		}
		str, ok := item.(string)
		if !ok {
			return nil, errors.Errorf("value of %q is not a string", key)
		}
		result[key] = str
	}
	return result, nil
}

// metadataField distinguishes an omitted field from an explicit JSON null.
func metadataField(fields map[string]interface{}, key string) (interface{}, error) {
	value, present := fields[key]
	if present && value == nil {
		return nil, errors.Errorf("%s must not be null", key)
	}
	return value, nil
}

func castMetadataField[T any](fields map[string]interface{}, key string) (T, error) {
	value, err := metadataField(fields, key)
	if err != nil {
		var zero T
		return zero, err
	}
	return CastIfPresent[T](value)
}

func metadataStringMap(fields map[string]interface{}, key string, overrides map[string]string) (map[string]string, error) {
	value, err := metadataField(fields, key)
	if err != nil {
		return nil, err
	}
	return toStringMap(value, overrides)
}
