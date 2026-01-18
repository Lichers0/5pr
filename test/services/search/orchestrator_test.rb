# frozen_string_literal: true

require "test_helper"

class Search::OrchestratorTest < ActiveSupport::TestCase
  test "search runs all strategies and merges results" do
    entry = Entry.create!(content: "Обедал с Петром")

    # Process with all strategies
    Search::EnrichedService.new.process(entry)
    Search::EmbeddingsService.new.process(entry)
    Search::GraphService.new.process(entry, created_at: Date.current)

    orchestrator = Search::Orchestrator.new
    results = orchestrator.search(
      query: "Петр",
      strategies: ["enriched", "embeddings", "graph"]
    )

    assert results[:sources].any?
    assert results[:debug][:strategy_results].key?("enriched")
    assert results[:debug][:strategy_results].key?("embeddings")
    assert results[:debug][:strategy_results].key?("graph")
  end
end
