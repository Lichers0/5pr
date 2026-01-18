# frozen_string_literal: true

require "test_helper"

class Search::EnrichedServiceTest < ActiveSupport::TestCase
  test "process extracts entities from content" do
    entry = Entry.create!(content: "Обедал с Петром в офисе")

    service = Search::EnrichedService.new
    service.process(entry)

    assert entry.entry_entities.exists?(entity_type: "person")
    assert entry.entry_enrichment.present?
  end

  test "search finds entries by canonical terms" do
    entry = Entry.create!(content: "Обед с Петром в кафе")
    Search::EnrichedService.new.process(entry)

    parsed_query = {
      intent: "find_entries",
      search_terms: [],
      filters: {
        persons: ["Пётр"],
        topics: [],
        places: ["кафе"],
        actions: [],
        date_range: nil,
        sentiment: nil
      }
    }
    results = Search::EnrichedService.new.search(parsed_query: parsed_query, limit: 5)

    assert_includes results[:entry_ids], entry.id
  end
end
