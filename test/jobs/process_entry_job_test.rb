# frozen_string_literal: true

require "test_helper"

class ProcessEntryJobTest < ActiveJob::TestCase
  test "processes entry with all strategies" do
    entry = Entry.create!(content: "Обедал с Петром")

    ProcessEntryJob.perform_now(entry.id)

    entry.reload
    assert entry.entry_enrichment.present?
    assert entry.entry_embedding.present?
    assert entry.graph_entry_edges.any?
  end
end
