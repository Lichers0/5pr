# frozen_string_literal: true

module Search
  class Orchestrator
    STRATEGIES = {
      "enriched" => EnrichedService,
      "embeddings" => EmbeddingsService,
      "graph" => GraphService
    }.freeze

    def search(query:, strategies: STRATEGIES.keys, limit: 10, include_debug: true)
      start_time = Time.current
      strategy_results = {}
      all_entry_ids = []

      # Parse query once with LLM
      parsed = parse_query(query)

      strategies.each do |strategy_name|
        service = STRATEGIES[strategy_name]&.new
        next unless service

        strategy_start = Time.current
        result = service.search(parsed_query: parsed, limit: limit)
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

    def parse_query(query)
      Llm::QueryParser.parse(query).to_h
    end

    def generate_answer(query, sources)
      Llm::AnswerGenerator.generate(query, sources)
    end
  end
end
