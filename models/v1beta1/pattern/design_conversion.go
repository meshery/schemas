package pattern

import (
	"bytes"
	"encoding/json"
	"maps"
	"reflect"
	"strconv"
	"strings"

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

// The pattern file indicated by "p", is converted to the version pointed by "pattern", the version of the patternFile which implements the Hub interface indicates the version the conversion will happen.
// Only one version of the resource (patternfile in this case) should implement the Hub interface.
// "pattern" parameter acts as the destination and "p" the source.
func (p *PatternFile) ConvertTo(pattern conversion.Hub) error {
	patternFile, err := utils.Cast[*v1alpha2.PatternFile](pattern)
	if err != nil {
		return err
	}

	patternFile.Name = p.Name
	patternFile.PatternID = p.ID.String()
	patternFile.Version = p.Version

	for _, component := range p.Components {
		if component == nil {
			continue
		}

		service := v1alpha2.Service{}

		service.ApiVersion = component.Component.Version
		service.Type = component.Component.Kind
		componentId := component.ID
		service.Id = &componentId
		service.IsAnnotation = component.Metadata.IsAnnotation
		if component.Model != nil {
			service.Model = component.Model.Name
		}
		service.Version = component.Version
		service.Name = component.DisplayName

		err := p.convertToSettings(&service, component)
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

// The pattern file indicated by "pattern" is converted to the version to which *PatternFile belongs or simply the package version of the .go file.
// "pattern" parameter acts as the source and the "p" the destination.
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

	for _, service := range services {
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
		err := p.convertFromSettings(&component, service)
		if err != nil {
			return err
		}

		err = p.convertFromTraits(&component, service)
		if err != nil {
			return err
		}

		p.Components = append(p.Components, &component)
	}
	p.Relationships = make([]*relationship.RelationshipDefinition, 0)
	return nil

}

func (p *PatternFile) convertFromTraits(cmp *component.ComponentDefinition, service *v1alpha2.Service) error {
	extensionsMetadata, err := castIfPresent[map[string]interface{}](service.Traits["meshmap"])
	if err != nil {
		return errors.Wrapf(err, "failed to extract meshmap traits for the design file")
	}

	// Handle node id: traits.meshmap.id
	compNodeUUID, _ := uuid.NewV4()

	compNodeID, ok := extensionsMetadata["id"].(string)
	if ok {
		nodeID, err := uuid.FromString(compNodeID)
		if err == nil {
			compNodeUUID = nodeID
		}
	}

	isNamespaced := false
	cmp.ID = compNodeUUID
	_metadata := extensionsMetadata["meshmodel-metadata"]
	metadata := map[string]interface{}{}
	if _metadata != nil {
		metadata, err = utils.Cast[map[string]interface{}](_metadata)
		if err != nil {
			return errors.Wrapf(err, "unable to extract metadata for the component \"%s\" of type \"%s\" from the design file", cmp.DisplayName, cmp.Component.Kind)
		}

		namespaced, ok := metadata["isNamespaced"]
		if ok {
			reflectType := reflect.TypeOf(namespaced)
			if reflectType.Kind() == reflect.String {
				val, _ := namespaced.(string)
				if strings.ToLower(val) == "true" {
					isNamespaced = true
				}
			} else if reflectType.Kind() == reflect.Bool {
				isNamespaced, _ = namespaced.(bool)
			}
		}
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
	// Handle position properties: service.dependsOn/
	cmp.Metadata.AdditionalProperties["dependsOn"] = service.DependsOn

	// Handle whiteboardData: service.traits.whiteboardData
	cmp.Metadata.AdditionalProperties["whiteboardData"] = extensionsMetadata["whiteboardData"]

	// Handle fieldRef data
	cmp.Metadata.AdditionalProperties["fieldRefData"] = extensionsMetadata["fieldRefData"]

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

	extensionsMetadata := make(map[string]interface{}, 0)
	extensionsMetadata["meshmap"] = map[string]interface{}{
		"id":                 cmp.ID.String(),
		"meshmodel-data":     modelData,
		"meshmodel-metadata": metadata,
		"position":           nodePosition,
		"whiteboardData":     cmp.Metadata.AdditionalProperties["whiteboardData"],
		"fieldRefData":       cmp.Metadata.AdditionalProperties["fieldRefData"],
	}

	serviceDependencies, err := toStringSlice(cmp.Metadata.AdditionalProperties["dependsOn"])
	if err != nil {
		// this error can be ignored IMO
		return errors.Wrapf(err, "unable to extract dependOn (service.dependsOn)")
	}

	service.DependsOn = serviceDependencies
	service.Traits = extensionsMetadata
	// Handle relationships
	return nil
}

func (p *PatternFile) convertFromSettings(component *component.ComponentDefinition, service *v1alpha2.Service) error {
	configuration := conversion.CloneConfiguration(service.Settings)
	if configuration == nil {
		configuration = make(map[string]interface{})
	}
	metadata, err := castIfPresent[map[string]interface{}](configuration["metadata"])
	if err != nil {
		return errors.Wrap(err, "unable to extract service settings metadata")
	}
	if metadata == nil {
		metadata = make(map[string]interface{})
	}

	// Legacy service fields override matching keys while retaining other
	// configuration metadata. Keep merged maps in the JSON-decoded shape.
	for key, values := range map[string]map[string]string{"labels": service.Labels, "annotations": service.Annotations} {
		existing, err := toStringMap(metadata[key])
		if err != nil {
			return errors.Wrapf(err, "unable to extract service settings metadata.%s", key)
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
	} else if _, err := castIfPresent[string](metadata["namespace"]); err != nil {
		return errors.Wrap(err, "unable to extract service settings metadata.namespace")
	}
	configuration["metadata"] = metadata
	component.Configuration = configuration
	return nil
}

func (p *PatternFile) convertToSettings(service *v1alpha2.Service, component *component.ComponentDefinition) error {
	settings := conversion.CloneConfiguration(component.Configuration)
	configurationMetadata := settings["metadata"]

	_configurationMetadata, err := castIfPresent[map[string]interface{}](configurationMetadata)
	if err != nil {
		// if errors occurs exit the conversion, do not perform partial conversion
		// Eventually ask the user whether partial conversion is ok or not and do accordingly
		return errors.Wrapf(err, "unable to extract configuration metdata (labels/annotations)")
	}

	labels := _configurationMetadata["labels"]
	_labels, err := toStringMap(labels)
	if err != nil {
		return errors.Wrapf(err, "unable to extract metdata.labels")
	}

	annotations := _configurationMetadata["annotations"]
	_annotations, err := toStringMap(annotations)
	if err != nil {
		return errors.Wrapf(err, "unable to extract metdata.annotations")
	}

	service.Labels = _labels
	service.Annotations = _annotations

	service.Namespace, err = castIfPresent[string](_configurationMetadata["namespace"])
	if err != nil {
		// assign "default" namespace if conversion fails, log it the err rand continue?
		return errors.Wrapf(err, "unable to extract metdata.namespace")
	}

	// Labels, annotations and namespace move to their own Service fields. Strip
	// them from the copied metadata so the source design can be converted again.
	if _configurationMetadata != nil {
		delete(_configurationMetadata, "labels")
		delete(_configurationMetadata, "annotations")
		delete(_configurationMetadata, "namespace")
	}
	service.Settings = settings
	return nil
}

// castIfPresent casts value to T. An absent (nil) value yields the zero value of
// T; a value of any other type is still an error.
//
// Values that already have type T are returned directly, because utils.Cast
// rejects empty ones such as "" and nil slices.
func castIfPresent[T any](value interface{}) (T, error) {
	if value == nil {
		var zero T
		return zero, nil
	}
	if typed, ok := value.(T); ok {
		return typed, nil
	}
	return utils.Cast[T](value)
}

// toStringMap converts value to a map[string]string. It also accepts the
// map[string]interface{} produced by decoding JSON, provided every value is a
// string. An absent (nil) value yields a nil map.
func toStringMap(value interface{}) (map[string]string, error) {
	generic, ok := value.(map[string]interface{})
	if !ok {
		return castIfPresent[map[string]string](value)
	}
	result := make(map[string]string, len(generic))
	for key, item := range generic {
		str, ok := item.(string)
		if !ok {
			return nil, errors.Errorf("value of %q is not a string", key)
		}
		result[key] = str
	}
	return result, nil
}

// toStringSlice converts value to a []string. It also accepts the []interface{}
// produced by decoding JSON, provided every element is a string. An absent (nil)
// value yields a nil slice.
func toStringSlice(value interface{}) ([]string, error) {
	generic, ok := value.([]interface{})
	if !ok {
		return castIfPresent[[]string](value)
	}
	result := make([]string, 0, len(generic))
	for index, item := range generic {
		str, ok := item.(string)
		if !ok {
			return nil, errors.Errorf("element %d is not a string", index)
		}
		result = append(result, str)
	}
	return result, nil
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
