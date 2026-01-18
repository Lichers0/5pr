# frozen_string_literal: true

require "test_helper"

class EntryEmbeddingTest < ActiveSupport::TestCase
  test "validates presence of embedding" do
    embedding = EntryEmbedding.new(entry: entries(:one))
    assert_not embedding.valid?
    assert_includes embedding.errors[:embedding], "can't be blank"
  end

  test "entry_id is unique" do
    EntryEmbedding.create!(entry: entries(:one), embedding: Array.new(1536, 0.1))
    duplicate = EntryEmbedding.new(entry: entries(:one), embedding: Array.new(1536, 0.1))
    assert_not duplicate.valid?
  end
end
