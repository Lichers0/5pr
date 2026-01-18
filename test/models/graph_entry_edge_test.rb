# frozen_string_literal: true

require "test_helper"

class GraphEntryEdgeTest < ActiveSupport::TestCase
  setup do
    @entry = Entry.create!(content: "Test")
    @node = GraphNode.create!(node_type: "person", name: "Петров")
  end

  test "validates presence of relation" do
    edge = GraphEntryEdge.new(entry: @entry, graph_node: @node)
    assert_not edge.valid?
  end

  test "allows multiple edges between same entry and node" do
    GraphEntryEdge.create!(entry: @entry, graph_node: @node, relation: "mentions", event_date: "2026-01-15")
    edge2 = GraphEntryEdge.new(entry: @entry, graph_node: @node, relation: "mentions", event_date: "2026-01-16")
    assert edge2.valid?
  end
end
