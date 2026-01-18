# frozen_string_literal: true

require "test_helper"

class Llm::AnswerGeneratorTest < ActiveSupport::TestCase
  test "returns no results message for empty sources" do
    answer = Llm::AnswerGenerator.generate("test", [])

    assert_includes answer, "Не нашёл подходящих записей"
  end

  test "returns no results message for nil sources" do
    answer = Llm::AnswerGenerator.generate("test", nil)

    assert_includes answer, "Не нашёл подходящих записей"
  end

  test "generates answer from sources" do
    sources = [
      { content: "Обедал с Петром в кафе", created_at: Date.new(2024, 1, 15) }
    ]

    stub_llm_chat("Вы обедали с Петром 15 января в кафе [1].") do
      answer = Llm::AnswerGenerator.generate("что я делал с Петром?", sources)

      assert_includes answer, "Петром"
    end
  end

  test "limits sources to MAX_SOURCES" do
    sources = 10.times.map do |i|
      { content: "Entry #{i}", created_at: Date.current - i }
    end

    generator = Llm::AnswerGenerator.new
    formatted = generator.send(:format_sources, sources)

    # Should only have 5 sources [1] through [5]
    assert_equal 5, formatted.scan(/\[\d+\]/).count
    assert_includes formatted, "[1]"
    assert_includes formatted, "[5]"
    refute_includes formatted, "[6]"
  end

  test "truncates long content" do
    long_content = "a" * 1000
    sources = [{ content: long_content, created_at: Date.current }]

    generator = Llm::AnswerGenerator.new
    formatted = generator.send(:format_sources, sources)

    assert formatted.length < long_content.length
    assert_includes formatted, "..."
  end

  test "handles different date formats" do
    sources = [
      { content: "Test 1", created_at: Date.new(2024, 1, 15) },
      { content: "Test 2", created_at: Time.new(2024, 1, 16, 10, 30) },
      { content: "Test 3", created_at: "2024-01-17" },
      { content: "Test 4", created_at: nil }
    ]

    generator = Llm::AnswerGenerator.new
    formatted = generator.send(:format_sources, sources)

    assert_includes formatted, "2024-01-15"
    assert_includes formatted, "2024-01-16"
    assert_includes formatted, "2024-01-17"
    assert_includes formatted, "дата неизвестна"
  end

  test "returns fallback on error" do
    sources = [{ content: "Test", created_at: Date.current }]

    error_raiser = ->(_) { raise StandardError, "API error" }

    stub_llm_chat(error_raiser) do
      answer = Llm::AnswerGenerator.generate("test", sources)

      assert_includes answer, "Найдено 1 запись"
    end
  end

  test "pluralizes correctly" do
    generator = Llm::AnswerGenerator.new

    assert_equal "запись", generator.send(:pluralize_entries, 1)
    assert_equal "записи", generator.send(:pluralize_entries, 2)
    assert_equal "записи", generator.send(:pluralize_entries, 4)
    assert_equal "записей", generator.send(:pluralize_entries, 5)
    assert_equal "записей", generator.send(:pluralize_entries, 11)
    assert_equal "записей", generator.send(:pluralize_entries, 0)
    assert_equal "запись", generator.send(:pluralize_entries, 21)
    assert_equal "записи", generator.send(:pluralize_entries, 22)
  end

  test "handles string keys in sources" do
    sources = [{ "content" => "Test content", "created_at" => Date.current }]

    generator = Llm::AnswerGenerator.new
    formatted = generator.send(:format_sources, sources)

    assert_includes formatted, "Test content"
  end

  test "handles blank content gracefully" do
    sources = [
      { content: nil, created_at: Date.current },
      { content: "", created_at: Date.current },
      { content: "   ", created_at: Date.current }
    ]

    generator = Llm::AnswerGenerator.new
    # Should not raise
    formatted = generator.send(:format_sources, sources)
    assert_kind_of String, formatted
  end
end
