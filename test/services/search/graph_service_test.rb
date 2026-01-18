# frozen_string_literal: true

require "test_helper"

class Search::GraphServiceTest < ActiveSupport::TestCase
  test "process creates nodes and edges" do
    entry = Entry.create!(content: "Обедал с Петром в офисе")

    service = Search::GraphService.new
    service.process(entry, created_at: Date.new(2026, 1, 17))

    # LLM extracts "Пётр" (with ё) from "Петром"
    assert GraphNode.exists?(node_type: "person"), "Should create person node"
    assert entry.graph_entry_edges.exists?, "Should create edge to entry"
  end

  test "search finds entries by person" do
    entry = Entry.create!(content: "Встреча с Ивановым")
    service = Search::GraphService.new
    service.process(entry, created_at: Date.current)

    # Search uses lowercased query, should find "иванов"
    parsed_query = {
      intent: "find_entries",
      search_terms: [],
      filters: {
        persons: ["Иванов"],
        topics: [],
        places: [],
        actions: [],
        date_range: nil,
        sentiment: nil
      }
    }
    results = service.search(parsed_query: parsed_query, limit: 5)

    assert_includes results[:entry_ids], entry.id
  end
end
