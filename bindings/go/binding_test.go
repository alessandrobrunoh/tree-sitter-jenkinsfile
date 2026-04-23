package tree_sitter_jenkins_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_jenkins "github.com/tree-sitter/tree-sitter-jenkins/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_jenkins.Language())
	if language == nil {
		t.Errorf("Error loading Jenkins grammar")
	}
}
