# frozen_string_literal: true

module Search
  class EmbeddingsService
    EMBEDDING_MODEL = "text-embedding-3-small"
    DIMENSIONS = 1536
    MAX_DISTANCE = 0.65

    def process(entry)
      embedding = generate_embedding(entry.content)

      entry.create_entry_embedding!(
        embedding: embedding,
        embedding_model: EMBEDDING_MODEL
      )
    end

    def search(parsed_query:, limit: 10, timezone: "UTC")
      @timezone = ActiveSupport::TimeZone[timezone] || ActiveSupport::TimeZone["UTC"]
      original_query = parsed_query[:original] || build_query_text(parsed_query)
      query_embedding = generate_embedding(original_query)

      scope = EntryEmbedding.joins(:entry)
      scope = apply_date_filter(scope, parsed_query.dig(:filters, :date_range))

      results = scope.nearest_neighbors(:embedding, query_embedding, distance: "cosine").first(limit * 2)

      # Filter by max distance
      relevant_results = results.select { |r| r.neighbor_distance < MAX_DISTANCE }

      {
        entry_ids: relevant_results.map(&:entry_id).first(limit),
        distances: relevant_results.map(&:neighbor_distance).first(limit)
      }
    end

    private

    def generate_embedding(text)
      response = openai_client.embeddings(
        parameters: {
          model: EMBEDDING_MODEL,
          input: text
        }
      )

      response.dig("data", 0, "embedding")
    end

    def openai_client
      @openai_client ||= OpenAI::Client.new(
        access_token: Rails.application.credentials.dig(:openai, :api_key) || ENV.fetch("OPENAI_API_KEY", nil)
      )
    end

    def build_query_text(parsed_query)
      parts = []
      parts.concat(parsed_query[:search_terms] || [])

      filters = parsed_query[:filters] || {}
      parts.concat(filters[:persons] || [])
      parts.concat(filters[:topics] || [])
      parts.concat(filters[:places] || [])
      parts.concat(filters[:actions] || [])

      parts.join(" ")
    end

    def apply_date_filter(scope, date_range)
      return scope unless date_range.is_a?(Hash) && date_range[:type] == "absolute"

      if date_range[:from]
        from_utc = convert_to_utc(date_range[:from], start_of_day: true)
        scope = scope.where("entries.created_at >= ?", from_utc)
      end

      if date_range[:to]
        to_utc = convert_to_utc(date_range[:to], start_of_day: false)
        scope = scope.where("entries.created_at <= ?", to_utc)
      end

      scope
    end

    # Convert date in user's timezone to UTC
    def convert_to_utc(date, start_of_day:)
      return nil unless date

      time_in_tz = if start_of_day
        @timezone.local(date.year, date.month, date.day, 0, 0, 0)
      else
        @timezone.local(date.year, date.month, date.day, 23, 59, 59)
      end

      time_in_tz.utc
    end
  end
end
