package relationship

import (
	"os"
	"testing"
)

func TestWriteRelationshipDefinitionNeverOverwrites(t *testing.T) {
	dir := t.TempDir()
	// Enough writes that three random letters are all but certain to repeat.
	const writes = 1000
	for i := 0; i < writes; i++ {
		if err := (RelationshipDefinition{Kind: "edge"}).WriteRelationshipDefinition(dir, "json"); err != nil {
			t.Fatal(err)
		}
	}

	files, err := os.ReadDir(dir)
	if err != nil {
		t.Fatal(err)
	}
	if len(files) != writes {
		t.Fatalf("%d writes left %d files", writes, len(files))
	}
}
