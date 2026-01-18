# frozen_string_literal: true

require "test_helper"

class GraphNodeTest < ActiveSupport::TestCase
  test "validates presence of node_type" do
    node = GraphNode.new(name: "Test")
    assert_not node.valid?
  end

  test "normalizes name on save" do
    node = GraphNode.create!(node_type: "person", name: "Петров")
    assert_equal "петров", node.name_normalized
  end

  test "unique constraint on type and normalized name" do
    GraphNode.create!(node_type: "person", name: "Петров")
    duplicate = GraphNode.new(node_type: "person", name: "петров")
    assert_not duplicate.valid?
  end
end
