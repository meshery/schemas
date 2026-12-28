package conversion

import (
	"maps"
	"slices"

	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/pkg/errors"
)

func ServiceTraitsToMetadata(service *v1alpha2.Service, meshmap, metadata map[string]interface{}) {
	metadata["dependsOn"] = slices.Clone(service.DependsOn)
	copyMeshmapTraits(metadata, meshmap)
}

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
