# frozen_string_literal: true

require "test_helper"

class EntryTest < ActiveSupport::TestCase
  test "valid entry with content" do
    entry = Entry.new(content: "Test content")
    assert entry.valid?
  end

  test "invalid entry without content" do
    entry = Entry.new(content: nil)
    assert_not entry.valid?
    assert_includes entry.errors[:content], "can't be blank"
  end

  test "invalid entry with empty content" do
    entry = Entry.new(content: "")
    assert_not entry.valid?
  end
end
