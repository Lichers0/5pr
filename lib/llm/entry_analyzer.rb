# frozen_string_literal: true

module Llm
  # Analyzes entry content to extract title, tags, sentiment, and structured text
  class EntryAnalyzer
    SYSTEM_PROMPT = <<~PROMPT
      You are an assistant that analyzes personal journal entries.
      Analyze the provided text and return a JSON object with:
      - title: A concise one-sentence summary in the same language as the content
      - tags: An array of 3-5 relevant keywords/topics in the same language as the content
      - sentiment: One of "positive", "neutral", or "negative"
      - structured_text: An array of 3-7 key points extracted from the text, each point should be a concise statement in the same language as the content. Structure the raw thoughts into clear, actionable or informative bullet points.

      Return ONLY valid JSON, no additional text.
    PROMPT

    Result = Data.define(:title, :tags, :sentiment, :structured_text) do
      def to_h
        { title: title, tags: tags, sentiment: sentiment, structured_text: structured_text }
      end
    end

    class << self
      def analyze(content)
        new.analyze(content)
      end
    end

    def analyze(content)
      return empty_result if content.blank?

      response = Client.json_chat([
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: content }
      ])

      build_result(response)
    rescue StandardError => e
      Rails.logger.error("[Llm::EntryAnalyzer] Analysis failed: #{e.message}")
      empty_result
    end

    private

    def build_result(response)
      Result.new(
        title: response["title"].presence || "Untitled",
        tags: normalize_tags(response["tags"]),
        sentiment: normalize_sentiment(response["sentiment"]),
        structured_text: normalize_structured_text(response["structured_text"])
      )
    end

    def normalize_tags(tags)
      return [] unless tags.is_a?(Array)

      tags.map(&:to_s).reject(&:blank?).first(10)
    end

    def normalize_sentiment(sentiment)
      valid = %w[positive neutral negative]
      valid.include?(sentiment) ? sentiment : "neutral"
    end

    def normalize_structured_text(structured_text)
      return [] unless structured_text.is_a?(Array)

      structured_text.map(&:to_s).reject(&:blank?).first(10)
    end

    def empty_result
      Result.new(title: "Untitled", tags: [], sentiment: "neutral", structured_text: [])
    end
  end
end
