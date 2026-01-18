# frozen_string_literal: true

require "test_helper"

class Llm::QueryParserTest < ActiveSupport::TestCase
  test "returns empty result for blank query" do
    result = Llm::QueryParser.parse("")

    assert_equal "find_entries", result.intent
    assert_equal [], result.search_terms
    assert_equal [], result.filters[:persons]
  end

  test "result has correct structure" do
    mock_response = {
      "intent" => "find_entries",
      "search_terms" => ["обед"],
      "filters" => {
        "persons" => ["Пётр"],
        "topics" => ["еда"],
        "places" => [],
        "actions" => ["обедать"],
        "date_range" => { "type" => "relative", "value" => "last_week" },
        "sentiment" => nil
      }
    }

    stub_llm_json_chat(mock_response) do
      result = Llm::QueryParser.parse("обеды с Петром на прошлой неделе")

      assert_equal "find_entries", result.intent
      assert_equal ["обед"], result.search_terms
      assert_equal ["Пётр"], result.filters[:persons]
      assert_equal ["еда"], result.filters[:topics]
      assert_equal ["обедать"], result.filters[:actions]
      assert_equal({ type: "relative", value: "last_week" }, result.filters[:date_range])
    end
  end

  test "normalizes invalid intent to find_entries" do
    mock_response = { "intent" => "invalid_intent", "search_terms" => [], "filters" => {} }

    stub_llm_json_chat(mock_response) do
      result = Llm::QueryParser.parse("test")

      assert_equal "find_entries", result.intent
    end
  end

  test "normalizes invalid sentiment to nil" do
    mock_response = {
      "intent" => "find_entries",
      "search_terms" => [],
      "filters" => { "sentiment" => "invalid" }
    }

    stub_llm_json_chat(mock_response) do
      result = Llm::QueryParser.parse("test")

      assert_nil result.filters[:sentiment]
    end
  end

  test "validates date_range values" do
    mock_response = {
      "intent" => "find_entries",
      "search_terms" => [],
      "filters" => {
        "date_range" => { "type" => "relative", "value" => "invalid_value" }
      }
    }

    stub_llm_json_chat(mock_response) do
      result = Llm::QueryParser.parse("test")

      assert_nil result.filters[:date_range]
    end
  end

  test "parses absolute date range" do
    mock_response = {
      "intent" => "find_entries",
      "search_terms" => [],
      "filters" => {
        "date_range" => {
          "type" => "absolute",
          "from" => "2024-01-01",
          "to" => "2024-01-31"
        }
      }
    }

    stub_llm_json_chat(mock_response) do
      result = Llm::QueryParser.parse("test")

      assert_equal "absolute", result.filters[:date_range][:type]
      assert_equal Date.new(2024, 1, 1), result.filters[:date_range][:from]
      assert_equal Date.new(2024, 1, 31), result.filters[:date_range][:to]
    end
  end

  test "to_h returns hash representation" do
    mock_response = {
      "intent" => "find_entries",
      "search_terms" => ["test"],
      "filters" => {}
    }

    stub_llm_json_chat(mock_response) do
      result = Llm::QueryParser.parse("test")
      hash = result.to_h

      assert_kind_of Hash, hash
      assert_equal "find_entries", hash[:intent]
      assert_equal ["test"], hash[:search_terms]
    end
  end

  test "handles valid sentiments" do
    %w[positive negative neutral].each do |sentiment|
      mock_response = {
        "intent" => "find_entries",
        "search_terms" => [],
        "filters" => { "sentiment" => sentiment }
      }

      stub_llm_json_chat(mock_response) do
        result = Llm::QueryParser.parse("test")
        assert_equal sentiment, result.filters[:sentiment]
      end
    end
  end
end
