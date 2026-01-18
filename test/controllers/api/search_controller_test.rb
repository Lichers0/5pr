# frozen_string_literal: true

require "test_helper"

class Api::SearchControllerTest < ActionDispatch::IntegrationTest
  test "POST /api/search returns results" do
    entry = Entry.create!(content: "Тестовая запись")
    Search::EnrichedService.new.process(entry)
    Search::EmbeddingsService.new.process(entry)
    Search::GraphService.new.process(entry, created_at: Date.current)

    post api_search_path, params: {
      query: "тест",
      strategies: ["enriched", "embeddings", "graph"]
    }, as: :json

    assert_response :success
    json = JSON.parse(response.body)
    assert json.key?("answer")
    assert json.key?("sources")
  end
end
