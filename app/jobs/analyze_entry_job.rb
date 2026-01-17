# frozen_string_literal: true

class AnalyzeEntryJob < ApplicationJob
  queue_as :default

  def perform(entry_id)
    entry = Entry.find_by(id: entry_id)
    return if entry.nil?

    # Skip if already analyzed (has title set)
    return if entry.title.present?

    result = Llm::EntryAnalyzer.analyze(entry.content)

    entry.update!(
      title: result.title,
      tags: result.tags,
      sentiment: result.sentiment,
      structured_text: result.structured_text
    )

    Rails.logger.info("[AnalyzeEntryJob] Entry ##{entry_id} analyzed: #{result.title}")
  rescue StandardError => e
    Rails.logger.error("[AnalyzeEntryJob] Failed for entry ##{entry_id}: #{e.message}")
    raise # Re-raise to allow Solid Queue retry
  end
end
