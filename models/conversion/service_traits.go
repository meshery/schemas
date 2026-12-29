package conversion

import (
	"maps"
	"slices"
	"strings"

	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/pkg/errors"
)

// ServiceIsNamespaced reads isNamespaced from the legacy meshmodel-metadata
// trait. Explicit YAML or JSON null returns a conversion error. Booleans pass
// through, and strings are true only when they match "true" ignoring case.
// An omitted key or any other value type yields false.
func ServiceIsNamespaced(metadata map[string]interface{}) (bool, error) {
	value, present := metadata["isNamespaced"]
	if present && value == nil {
		return false, errors.New("meshmodel-metadata.isNamespaced must not be null")
	}
	switch namespaced := value.(type) {
	case bool:
		return namespaced, nil
	case string:
		return strings.ToLower(namespaced) == "true", nil
	default:
		return false, nil
	}
}

// ServiceTraitsToMetadata copies service.dependsOn and the whiteboardData and
// fieldRefData entries from service.traits.meshmap into the component metadata's
// additional properties. Those values can be edited independently of the service.
func ServiceTraitsToMetadata(service *v1alpha2.Service, meshmap, metadata map[string]interface{}) {
	metadata["dependsOn"] = slices.Clone(service.DependsOn)
	copyMeshmapTraits(metadata, meshmap)
}

// ServiceTraitsFromMetadata exports independent copies of the fields described
// by [ServiceTraitsToMetadata] to their legacy locations. It returns an error
// if dependsOn has a value that cannot be read as a list of strings.
func ServiceTraitsFromMetadata(metadata, meshmap map[string]interface{}, service *v1alpha2.Service) error {
	dependencies, err := copyServiceDependencies(metadata["dependsOn"])
	if err != nil {
		return errors.Wrap(err, "unable to extract dependOn (service.dependsOn)")
	}

	service.DependsOn = dependencies
	copyMeshmapTraits(meshmap, metadata)
	return nil
}

func copyMeshmapTraits(destination, source map[string]interface{}) {
	maps.Copy(destination, CloneConfiguration(map[string]interface{}{
		"whiteboardData": source["whiteboardData"],
		"fieldRefData":   source["fieldRefData"],
	}))
}

func copyServiceDependencies(value interface{}) ([]string, error) {
	generic, ok := value.([]interface{})
	if !ok {
		dependencies, err := CastIfPresent[[]string](value)
		return slices.Clone(dependencies), err
	}

	dependencies := make([]string, len(generic))
	for index, item := range generic {
		dependency, ok := item.(string)
		if !ok {
			return nil, errors.Errorf("element %d is not a string", index)
		}
		dependencies[index] = dependency
	}
	return dependencies, nil
}
