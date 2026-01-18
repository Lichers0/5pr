# frozen_string_literal: true

module Search
  class Orchestrator
    STRATEGIES = {
      "enriched" => EnrichedService,
      "embeddings" => EmbeddingsService,
      "graph" => GraphService
    }.freeze

    def search(query:, strategies: STRATEGIES.keys, limit: 10, include_debug: true, timezone: "UTC")
      start_time = Time.current
      strategy_results = {}
      all_entry_ids = []

      # Get current date in user's timezone for LLM
      tz = ActiveSupport::TimeZone[timezone] || ActiveSupport::TimeZone["UTC"]
      current_date = Time.current.in_time_zone(tz).to_date

      # Parse query once with LLM
      parsed = parse_query(query, current_date: current_date)

      strategies.each do |strategy_name|
        service = STRATEGIES[strategy_name]&.new
        next unless service

        strategy_start = Time.current
        result = service.search(parsed_query: parsed, limit: limit, timezone: timezone)
        strategy_time = ((Time.current - strategy_start) * 1000).round

        strategy_results[strategy_name] = result.merge(time_ms: strategy_time)
        all_entry_ids.concat(result[:entry_ids])
      end

      merged_ids = merge_results(all_entry_ids, limit)
      entries = Entry.where(id: merged_ids).index_by(&:id)
      sources = merged_ids.map { |id| format_source(entries[id]) }.compact

      total_time = ((Time.current - start_time) * 1000).round

      response = {
        answer: generate_answer(query, sources),
        sources: sources
      }

      if include_debug
        response[:debug] = {
          parsed_query: parsed.merge(original: query),
          timezone: {
            requested: timezone,
            resolved: tz.name,
            current_date_in_tz: current_date.to_s,
            date_range_utc: build_date_range_utc(parsed.dig(:filters, :date_range), tz)
          },
          strategy_results: strategy_results,
          merged_ranking: merged_ids,
          total_time_ms: total_time
        }
      end

      response
    end

    private

    def merge_results(entry_ids, limit)
      # Score by frequency across strategies
      scores = entry_ids.tally
      scores.sort_by { |_, count| -count }.first(limit).map(&:first)
    end

    def format_source(entry)
      return nil unless entry

      {
        entry_id: entry.id,
        content: entry.content,
        created_at: entry.created_at,
        relevance_score: 1.0
      }
    end

    def parse_query(query, current_date:)
      Llm::QueryParser.parse(query, current_date: current_date).to_h
    end

    def generate_answer(query, sources)
      Llm::AnswerGenerator.generate(query, sources)
    end

    def build_date_range_utc(date_range, tz)
      return nil unless date_range.is_a?(Hash) && date_range[:type] == "absolute"

      result = {}

      if date_range[:from]
        from_time = tz.local(date_range[:from].year, date_range[:from].month, date_range[:from].day, 0, 0, 0)
        result[:from_utc] = from_time.utc.iso8601
      end

      if date_range[:to]
        to_time = tz.local(date_range[:to].year, date_range[:to].month, date_range[:to].day, 23, 59, 59)
        result[:to_utc] = to_time.utc.iso8601
      end

      result.presence
    end
  end
end
