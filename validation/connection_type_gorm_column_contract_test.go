package validation

import (
	"sync"
	"testing"

	modelv1beta2 "github.com/meshery/schemas/models/v1beta2/model"
	connectionv1beta3 "github.com/meshery/schemas/models/v1beta3/connection"
	"gorm.io/gorm/schema"
)

const connectionsTypeColumn = "type"

func TestConnectionTypeMapsToTypeColumn(t *testing.T) {
	s, err := schema.Parse(&connectionv1beta3.Connection{}, &sync.Map{}, schema.NamingStrategy{})
	if err != nil {
		t.Fatalf("parse v1beta3 Connection: %v", err)
	}
	f := s.LookUpField("ConnectionType")
	if f == nil {
		t.Fatal("v1beta3 Connection has no ConnectionType field")
	}
	if f.DBName != connectionsTypeColumn {
		t.Errorf("Connection.ConnectionType DBName = %q, want %q", f.DBName, connectionsTypeColumn)
	}
}

func TestModelDefinitionRegistrantConnectionTypeMapsToTypeColumn(t *testing.T) {
	s, err := schema.Parse(&modelv1beta2.ModelDefinition{}, &sync.Map{}, schema.NamingStrategy{})
	if err != nil {
		t.Fatalf("parse v1beta2 ModelDefinition: %v", err)
	}
	rel, ok := s.Relationships.Relations["Registrant"]
	if !ok {
		t.Fatal("v1beta2 ModelDefinition has no Registrant relation")
	}
	f := rel.FieldSchema.LookUpField("ConnectionType")
	if f == nil {
		t.Fatal("Registrant relation schema has no ConnectionType field")
	}
	if f.DBName != connectionsTypeColumn {
		t.Errorf("Registrant.ConnectionType DBName = %q, want %q", f.DBName, connectionsTypeColumn)
	}
}
