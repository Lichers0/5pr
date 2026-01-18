# frozen_string_literal: true

class ProcessEntryJob < ApplicationJob
  queue_as :default

  def perform(entry_id)
    entry = Entry.find(entry_id)

    # Extract entities ONCE with LLM (optimization: 1 API call instead of 2)
    llm_result = Llm::EntityExtractor.extract(entry.content)

    # Enriched strategy: entities + enrichment (reuse LLM result)
    Search::EnrichedService.new.process(entry, llm_result: llm_result)

    # Embeddings strategy: vector embedding
    Search::EmbeddingsService.new.process(entry)

    # Graph strategy: nodes + edges (reuse LLM result)
    Search::GraphService.new.process(entry, created_at: entry.created_at, llm_result: llm_result)

    Rails.logger.info("[ProcessEntryJob] Entry ##{entry_id} indexed for search")
  end
end
