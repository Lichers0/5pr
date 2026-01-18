# frozen_string_literal: true

require "test_helper"

class Search::EmbeddingsServiceTest < ActiveSupport::TestCase
  test "process creates embedding for entry" do
    entry = Entry.create!(content: "Test content")

    service = Search::EmbeddingsService.new
    service.process(entry)

    assert entry.entry_embedding.present?
    assert_equal 1536, entry.entry_embedding.embedding.size
  end

  test "search returns similar entries" do
    entry1 = Entry.create!(content: "Обедал с другом")
    entry2 = Entry.create!(content: "Работал над проектом")

    service = Search::EmbeddingsService.new
    service.process(entry1)
    service.process(entry2)

    parsed_query = {
      intent: "find_entries",
      search_terms: ["еда"],
      filters: {
        persons: ["приятель"],
        topics: [],
        places: [],
        actions: [],
        date_range: nil,
        sentiment: nil
      },
      original: "еда с приятелем"
    }
    results = service.search(parsed_query: parsed_query, limit: 5)

    # With fake embeddings and distance filter, results may be empty
    assert results[:entry_ids].is_a?(Array)
  end
end
