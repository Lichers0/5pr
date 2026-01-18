# frozen_string_literal: true

# Factory for creating entries with full search indexing
# Usage in seeds:
#   EntryFactory.create("Обедал с Петром в кафе", created_at: 3.days.ago)
#
class EntryFactory
  class << self
    # Create entry with all search data (embeddings, entities, graph)
    # @param content [String] Entry content
    # @param created_at [Time, Date] When entry was created (default: Time.current)
    # @param title [String, nil] Optional title (will be generated if nil)
    # @param tags [Array<String>] Optional tags
    # @param sentiment [String] Sentiment: positive, neutral, negative
    # @return [Entry] Created entry with all search data
    def create(content, created_at: Time.current, title: nil, tags: [], sentiment: "neutral")
      entry = nil

      # Temporarily disable callbacks to prevent async job from running
      Entry.skip_callback(:commit, :after, :schedule_analysis, raise: false)
      Entry.skip_callback(:commit, :after, :schedule_processing, raise: false)

      begin
        entry = Entry.create!(
          content: content,
          title: title,
          tags: tags,
          sentiment: sentiment,
          created_at: created_at,
          updated_at: created_at
        )

        # Process with all search strategies synchronously
        process_entry(entry, created_at)
      ensure
        # Re-enable callbacks
        Entry.set_callback(:commit, :after, :schedule_analysis, raise: false)
        Entry.set_callback(:commit, :after, :schedule_processing, raise: false)
      end

      entry
    end

    # Batch create entries
    # @param entries_data [Array<Hash>] Array of { content:, created_at:, ... }
    # @return [Array<Entry>] Created entries
    def create_batch(entries_data)
      entries_data.map do |data|
        create(
          data[:content],
          created_at: data[:created_at] || Time.current,
          title: data[:title],
          tags: data[:tags] || [],
          sentiment: data[:sentiment] || "neutral"
        )
      end
    end

    private

    def process_entry(entry, created_at)
      # Extract entities ONCE with LLM (optimization: 1 API call instead of 2)
      llm_result = Llm::EntityExtractor.extract(entry.content)

      # Enriched strategy: entities + enrichment (reuse LLM result)
      Search::EnrichedService.new.process(entry, llm_result: llm_result)

      # Embeddings strategy: vector embedding (no LLM extraction needed)
      Search::EmbeddingsService.new.process(entry)

      # Graph strategy: nodes + edges (reuse LLM result)
      Search::GraphService.new.process(entry, created_at: created_at, llm_result: llm_result)
    end
  end
end
