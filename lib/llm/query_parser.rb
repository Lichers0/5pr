# frozen_string_literal: true

module Llm
  # Parses natural language search queries into structured filters
  #
  # Usage:
  #   result = Llm::QueryParser.parse("что я делал с Петром на прошлой неделе?")
  #   result.intent         # => "find_entries"
  #   result.search_terms   # => []
  #   result.filters        # => { persons: ["Пётр"], date_range: { type: "relative", value: "last_week" }, ... }
  class QueryParser
    Result = Data.define(:intent, :search_terms, :filters) do
      def to_h
        { intent: intent, search_terms: search_terms, filters: filters }
      end
    end

    VALID_INTENTS = %w[find_entries count summarize compare].freeze
    VALID_DATE_VALUES = %w[today yesterday last_week last_month last_year].freeze
    VALID_SENTIMENTS = %w[positive negative neutral].freeze

    class << self
      def parse(query)
        new.parse(query)
      end
    end

    def parse(query)
      return empty_result if query.blank?

      response = Client.json_chat([
        { role: "system", content: PromptLoader.load(:query_parser) },
        { role: "user", content: query }
      ])

      build_result(response)
    rescue StandardError => e
      Rails.logger.error("[Llm::QueryParser] Parse failed: #{e.message}")
      empty_result
    end

    private

    def build_result(response)
      Result.new(
        intent: normalize_intent(response["intent"]),
        search_terms: normalize_search_terms(response["search_terms"]),
        filters: normalize_filters(response["filters"])
      )
    end

    def normalize_intent(intent)
      VALID_INTENTS.include?(intent) ? intent : "find_entries"
    end

    def normalize_search_terms(terms)
      return [] unless terms.is_a?(Array)

      terms.map(&:to_s).reject(&:blank?).uniq
    end

    def normalize_filters(filters)
      return default_filters unless filters.is_a?(Hash)

      {
        persons: normalize_string_array(filters["persons"]),
        topics: normalize_string_array(filters["topics"]),
        places: normalize_string_array(filters["places"]),
        actions: normalize_string_array(filters["actions"]),
        date_range: normalize_date_range(filters["date_range"]),
        sentiment: normalize_sentiment(filters["sentiment"])
      }
    end

    def normalize_string_array(arr)
      return [] unless arr.is_a?(Array)

      arr.map(&:to_s).reject(&:blank?).uniq
    end

    def normalize_date_range(date_range)
      return nil unless date_range.is_a?(Hash)

      type = date_range["type"]&.to_s
      return nil unless %w[relative absolute].include?(type)

      if type == "relative"
        value = date_range["value"]&.to_s
        return nil unless VALID_DATE_VALUES.include?(value)

        { type: "relative", value: value }
      else
        from_date = parse_date(date_range["from"])
        to_date = parse_date(date_range["to"])
        return nil unless from_date || to_date

        { type: "absolute", from: from_date, to: to_date }
      end
    end

    def parse_date(date_str)
      return nil unless date_str.is_a?(String)

      Date.parse(date_str)
    rescue ArgumentError
      nil
    end

    def normalize_sentiment(sentiment)
      VALID_SENTIMENTS.include?(sentiment) ? sentiment : nil
    end

    def default_filters
      {
        persons: [],
        topics: [],
        places: [],
        actions: [],
        date_range: nil,
        sentiment: nil
      }
    end

    def empty_result
      Result.new(
        intent: "find_entries",
        search_terms: [],
        filters: default_filters
      )
    end
  end
end
