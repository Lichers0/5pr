# frozen_string_literal: true

module Search
  class EmbeddingsService
    EMBEDDING_MODEL = "text-embedding-3-small"
    DIMENSIONS = 1536
    MAX_DISTANCE = 0.8

    def process(entry)
      embedding = generate_embedding(entry.content)

      entry.create_entry_embedding!(
        embedding: embedding,
        embedding_model: EMBEDDING_MODEL
      )
    end

    def search(parsed_query:, limit: 10)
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
      return scope unless date_range.is_a?(Hash)

      case date_range[:type]
      when "relative"
        apply_relative_date_filter(scope, date_range[:value])
      when "absolute"
        scope = scope.where("entries.created_at >= ?", date_range[:from]) if date_range[:from]
        scope = scope.where("entries.created_at <= ?", date_range[:to]) if date_range[:to]
        scope
      else
        scope
      end
    end

    def apply_relative_date_filter(scope, value)
      case value
      when "today"
        scope.where("entries.created_at >= ?", Time.current.beginning_of_day)
      when "yesterday"
        scope.where("entries.created_at >= ?", 1.day.ago.beginning_of_day)
             .where("entries.created_at < ?", Time.current.beginning_of_day)
      when "last_week"
        scope.where("entries.created_at >= ?", 1.week.ago.beginning_of_day)
      when "last_month"
        scope.where("entries.created_at >= ?", 1.month.ago.beginning_of_day)
      when "last_year"
        scope.where("entries.created_at >= ?", 1.year.ago.beginning_of_day)
      else
        scope
      end
    end
  end
end
