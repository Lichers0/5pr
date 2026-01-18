# frozen_string_literal: true

require "test_helper"

class EntryEntityTest < ActiveSupport::TestCase
  test "validates presence of entity_type" do
    entity = EntryEntity.new(entry: entries(:one), canonical: "test")
    assert_not entity.valid?
    assert_includes entity.errors[:entity_type], "can't be blank"
  end

  test "validates presence of canonical" do
    entity = EntryEntity.new(entry: entries(:one), entity_type: "topic")
    assert_not entity.valid?
    assert_includes entity.errors[:canonical], "can't be blank"
  end

  test "valid with all required attributes" do
    entity = EntryEntity.new(
      entry: entries(:one),
      entity_type: "topic",
      canonical: "питание",
      original: "обед"
    )
    assert entity.valid?
  end
end
