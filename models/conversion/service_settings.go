package conversion

import (
	"github.com/meshery/meshkit/utils"
	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/pkg/errors"
)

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

	// Legacy service fields override matching keys while retaining other
	// configuration metadata. Keep merged maps in the JSON-decoded shape.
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

	if labels == nil || len(labels) > 0 {
		delete(metadata, "labels")
	}
	if annotations == nil || len(annotations) > 0 {
		delete(metadata, "annotations")
	}
	if metadata["namespace"] == nil || namespace != "" {
		delete(metadata, "namespace")
	}
	service.Labels = labels
	service.Annotations = annotations
	service.Namespace = namespace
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
