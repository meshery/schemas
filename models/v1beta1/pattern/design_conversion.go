package pattern

import (
	"bytes"
	"encoding/json"
	"maps"
	"slices"
	"strconv"

	"github.com/gofrs/uuid"
	"github.com/meshery/meshkit/utils"
	"github.com/meshery/schemas/models/conversion"
	"github.com/meshery/schemas/models/core"
	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/meshery/schemas/models/v1beta1"
	"github.com/meshery/schemas/models/v1beta1/component"
	"github.com/meshery/schemas/models/v1beta1/model"
	"github.com/meshery/schemas/models/v1beta2/relationship"
	"github.com/pkg/errors"
)

type position struct {
	X float64 `json:"posX" yaml:"posX"`
	Y float64 `json:"posY" yaml:"posY"`
}

// ConvertTo exports the receiver into the legacy v1alpha2 PatternFile passed
// as pattern. See [conversion.ConfigurationToService] for the settings and
// Kubernetes metadata rules and [conversion.ServiceTraitsFromMetadata] for traits.
func (p *PatternFile) ConvertTo(pattern conversion.Hub) error {
	patternFile, err := utils.Cast[*v1alpha2.PatternFile](pattern)
	if err != nil {
		return err
	}

	patternFile.Name = p.Name
	patternFile.PatternID = p.ID.String()
	patternFile.Version = p.Version

	seen := make(map[uuid.UUID]bool, len(p.Components))
	for _, component := range p.Components {
		if component == nil {
			continue
		}

		service := v1alpha2.Service{}

		service.ApiVersion = component.Component.Version
		service.Type = component.Component.Kind
		componentId := component.ID
		if componentId == uuid.Nil {
			// Services are keyed by ID, so components without one would
			// overwrite each other.
			componentId, err = uuid.NewV4()
			if err != nil {
				return err
			}
			// Copy so the source design is left as it was.
			withID := *component
			withID.ID = componentId
			component = &withID
		}
		if seen[componentId] {
			return errors.Errorf("more than one component has the ID %s", componentId)
		}
		seen[componentId] = true
		service.Id = &componentId
		service.IsAnnotation = component.Metadata.IsAnnotation
		if component.Model != nil {
			service.Model = component.Model.Name
		}
		service.Version = component.Version
		service.Name = component.DisplayName

		err := conversion.ConfigurationToService(component.Configuration, &service)
		if err != nil {
			return err
		}

		err = p.convertToTraits(&service, component)
		if err != nil {
			return err
		}

		patternFile.Services[service.Id.String()] = &service
	}

	return nil
}

// ConvertFrom imports the legacy v1alpha2 PatternFile passed as pattern into
// the receiver. See [conversion.ConfigurationFromService] for the settings and
// Kubernetes metadata rules. See [conversion.ServiceIsNamespaced] and
// [conversion.ServiceTraitsToMetadata] for legacy trait handling.
// Component IDs are selected by [conversion.ServiceComponentIDs]. A component is
// an annotation if the service or its component metadata says so.
func (p *PatternFile) ConvertFrom(pattern conversion.Hub) error {
	patternFile, err := utils.Cast[*v1alpha2.PatternFile](pattern)
	if err != nil {
		return err
	}

	p.ID = uuid.FromStringOrNil(patternFile.PatternID)
	p.Name = patternFile.Name
	p.SchemaVersion = v1beta1.DesignSchemaVersion
	p.Version = patternFile.Version

	services := patternFile.Services

	componentIDs := conversion.ServiceComponentIDs(services)
	// Map order is random, so walk the services by key to keep the
	// components in the same order every time.
	for _, key := range slices.Sorted(maps.Keys(services)) {
		service := services[key]
		if service == nil {
			continue
		}

		// definition version
		compDefVersion := service.Version
		if compDefVersion == "" {
			compDefVersion = "v1.0.0"
		}
		component := component.ComponentDefinition{
			SchemaVersion: v1beta1.ComponentSchemaVersion,
			Version:       compDefVersion,
			DisplayName:   service.Name,
			Component: component.Component{
				Kind:    service.Type,
				Version: service.ApiVersion,
			},
			Model: &model.ModelDefinition{
				SchemaVersion: v1beta1.ModelSchemaVersion,
				Name:          service.Model,
			},
		}
		component.Configuration, err = conversion.ConfigurationFromService(service)
		if err != nil {
			return err
		}

		err = p.convertFromTraits(&component, service, componentIDs[service])
		if err != nil {
			return err
		}

		p.Components = append(p.Components, &component)
	}
	p.Relationships = make([]*relationship.RelationshipDefinition, 0)
	return nil

}

func (p *PatternFile) convertFromTraits(cmp *component.ComponentDefinition, service *v1alpha2.Service, componentID uuid.UUID) error {
	extensionsMetadata, err := conversion.CastIfPresent[map[string]interface{}](service.Traits["meshmap"])
	if err != nil {
		return errors.Wrapf(err, "failed to extract meshmap traits for the design file")
	}

	// componentID comes from conversion.ServiceComponentIDs.
	compNodeUUID := componentID
	if compNodeUUID == uuid.Nil {
		compNodeUUID, _ = uuid.NewV4()
	}

	cmp.ID = compNodeUUID
	_metadata := extensionsMetadata["meshmodel-metadata"]
	metadata := map[string]interface{}{}
	if _metadata != nil {
		metadata, err = utils.Cast[map[string]interface{}](_metadata)
		if err != nil {
			return errors.Wrapf(err, "unable to extract metadata for the component \"%s\" of type \"%s\" from the design file", cmp.DisplayName, cmp.Component.Kind)
		}
	}
	isNamespaced, err := conversion.ServiceIsNamespaced(metadata)
	if err != nil {
		return err
	}

	// metadata is the source's own map; copy it before removing a key.
	metadata = maps.Clone(metadata)
	delete(metadata, "isNamespaced")
	// Handle component metadata: traits.meshmap.meshmodel-metadata
	_compMetadata, err := utils.MarshalAndUnmarshal[map[string]interface{}, component.ComponentDefinition_Metadata](metadata)
	if err != nil {
		return errors.Wrapf(err, "unable to extract metadata for the component \"%s\" of type \"%s\" from the design file", cmp.DisplayName, cmp.Component.Kind)
	}

	cmp.Metadata = _compMetadata
	cmp.Metadata.IsNamespaced = isNamespaced
	cmp.Metadata.IsAnnotation = cmp.Metadata.IsAnnotation || service.IsAnnotation

	pos, err := utils.MarshalAndUnmarshal[interface{}, *position](extensionsMetadata["position"])
	if err == nil && pos != nil {
		if cmp.Styles == nil {
			cmp.Styles = &core.ComponentStyles{}
		}
		if cmp.Styles.Position == nil {
			cmp.Styles.Position = &struct {
				X float64 `json:"x" yaml:"x"`
				Y float64 `json:"y" yaml:"y"`
			}{}
		}
		cmp.Styles.Position.X = pos.X
		cmp.Styles.Position.Y = pos.Y
	}

	if cmp.Metadata.AdditionalProperties == nil {
		cmp.Metadata.AdditionalProperties = make(map[string]interface{})
	}
	conversion.ServiceTraitsToMetadata(service, extensionsMetadata, cmp.Metadata.AdditionalProperties)

	return nil
}

func (p *PatternFile) convertToTraits(service *v1alpha2.Service, cmp *component.ComponentDefinition) error {
	// ConvertFrom reads traits.meshmap in its decoded-JSON shape, so write it that
	// way: the output must be usable without being serialized first.
	metadata, err := toDecodedMap(cmp.Metadata)
	if err != nil {
		return errors.Wrapf(err, "unable to extract component metadata")
	}

	var modelData interface{}
	if cmp.Model != nil {
		modelData, err = toDecodedMap(cmp.Model)
		if err != nil {
			return errors.Wrapf(err, "unable to extract component model")
		}
	}

	// Styles holds the position ConvertFrom populates; fall back to the metadata
	// property for designs that only carry it there.
	nodePosition := cmp.Metadata.AdditionalProperties["position"]
	if cmp.Styles != nil && cmp.Styles.Position != nil {
		nodePosition = map[string]interface{}{
			"posX": cmp.Styles.Position.X,
			"posY": cmp.Styles.Position.Y,
		}
	}

	extensionsMetadata := map[string]interface{}{
		"id":                 cmp.ID.String(),
		"meshmodel-data":     modelData,
		"meshmodel-metadata": metadata,
		"position":           nodePosition,
	}

	if err := conversion.ServiceTraitsFromMetadata(cmp.Metadata.AdditionalProperties, extensionsMetadata, service); err != nil {
		return err
	}

	service.Traits = map[string]interface{}{"meshmap": extensionsMetadata}
	// Handle relationships
	return nil
}

// toDecodedMap returns value in the shape decoding its JSON produces, except that
// integers stay integers, so that large ones are not rounded through float64.
// json.Number is not left in the result because YAML would write it as a string.
func toDecodedMap(value interface{}) (map[string]interface{}, error) {
	data, err := json.Marshal(value)
	if err != nil {
		return nil, err
	}
	decoder := json.NewDecoder(bytes.NewReader(data))
	decoder.UseNumber()
	var result map[string]interface{}
	if err := decoder.Decode(&result); err != nil {
		return nil, err
	}
	for key, item := range result {
		result[key] = resolveNumbers(item)
	}
	return result, nil
}

// resolveNumbers replaces every json.Number in a decoded value with an int64,
// uint64 or float64, in that order of preference.
func resolveNumbers(value interface{}) interface{} {
	switch typed := value.(type) {
	case json.Number:
		if integer, err := strconv.ParseInt(typed.String(), 10, 64); err == nil {
			return integer
		}
		if unsigned, err := strconv.ParseUint(typed.String(), 10, 64); err == nil {
			return unsigned
		}
		float, err := typed.Float64()
		if err != nil {
			return typed
		}
		return float
	case map[string]interface{}:
		for key, item := range typed {
			typed[key] = resolveNumbers(item)
		}
	case []interface{}:
		for index, item := range typed {
			typed[index] = resolveNumbers(item)
		}
	}
	return value
}
