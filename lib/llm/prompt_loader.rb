# frozen_string_literal: true

module Llm
  # Loads and caches LLM prompts from .md files with variable interpolation
  #
  # Usage:
  #   Llm::PromptLoader.load(:entity_extractor)
  #   Llm::PromptLoader.load(:answer_generator, query: "test", sources: "...")
  #
  # Caching:
  #   - Production: prompts are cached after first load
  #   - Development: prompts are reloaded on every call
  class PromptLoader
    PROMPTS_DIR = Rails.root.join("lib/prompts")

    class PromptNotFoundError < StandardError; end

    class << self
      def load(name, variables = {})
        content = fetch_prompt(name)
        interpolate(content, variables)
      end

      def clear_cache
        @cache = {}
      end

      private

      def fetch_prompt(name)
        return read_prompt(name) unless cache_enabled?

        cache[name] ||= read_prompt(name)
      end

      def read_prompt(name)
        path = PROMPTS_DIR.join("#{name}.md")

        unless path.exist?
          raise PromptNotFoundError, "Prompt '#{name}' not found at #{path}"
        end

        # Skip markdown header (first line starting with #)
        content = path.read
        lines = content.lines
        lines = lines.drop(1) if lines.first&.start_with?("#")
        lines.join.strip
      end

      def interpolate(content, variables)
        return content if variables.empty?

        variables.reduce(content) do |text, (key, value)|
          text.gsub("{{#{key}}}", value.to_s)
        end
      end

      def cache_enabled?
        Rails.env.production?
      end

      def cache
        @cache ||= {}
      end
    end
  end
end
