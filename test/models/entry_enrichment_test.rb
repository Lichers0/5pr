# frozen_string_literal: true

require "test_helper"

class EntryEnrichmentTest < ActiveSupport::TestCase
  test "belongs to entry" do
    enrichment = EntryEnrichment.new(entry: entries(:one))
    assert_equal entries(:one), enrichment.entry
  end

  test "entry_id is unique" do
    EntryEnrichment.create!(entry: entries(:one))
    duplicate = EntryEnrichment.new(entry: entries(:one))
    assert_not duplicate.valid?
  end
end
