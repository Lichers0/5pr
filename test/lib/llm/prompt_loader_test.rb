# frozen_string_literal: true

require "test_helper"

class Llm::PromptLoaderTest < ActiveSupport::TestCase
  setup do
    Llm::PromptLoader.clear_cache
  end

  test "loads existing prompt file" do
    prompt = Llm::PromptLoader.load(:entity_extractor)

    assert prompt.present?
    assert_includes prompt, "JSON"
    assert_includes prompt, "persons"
  end

  test "raises error for non-existent prompt" do
    assert_raises(Llm::PromptLoader::PromptNotFoundError) do
      Llm::PromptLoader.load(:non_existent_prompt)
    end
  end

  test "interpolates variables" do
    prompt = Llm::PromptLoader.load(:answer_generator,
      query: "test query",
      sources: "test sources"
    )

    assert_includes prompt, "test query"
    assert_includes prompt, "test sources"
    refute_includes prompt, "{{query}}"
    refute_includes prompt, "{{sources}}"
  end

  test "skips markdown header" do
    prompt = Llm::PromptLoader.load(:entity_extractor)

    refute prompt.start_with?("#")
  end

  test "returns content without variables unchanged" do
    prompt = Llm::PromptLoader.load(:entity_extractor)
    prompt_again = Llm::PromptLoader.load(:entity_extractor)

    assert_equal prompt, prompt_again
  end
end
