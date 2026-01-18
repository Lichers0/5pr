# frozen_string_literal: true

module Llm
  # Generates natural language answers based on search results
  #
  # Usage:
  #   sources = [{ id: 1, content: "...", created_at: Date.today }]
  #   answer = Llm::AnswerGenerator.generate("что я делал вчера?", sources)
  class AnswerGenerator
    MAX_SOURCES = 5
    MAX_CONTENT_LENGTH = 500

    class << self
      def generate(query, sources)
        new.generate(query, sources)
      end
    end

    def generate(query, sources)
      return no_results_answer if sources.blank?

      formatted_sources = format_sources(sources)

      prompt = PromptLoader.load(:answer_generator,
        query: query,
        sources: formatted_sources
      )

      Client.chat([
        { role: "system", content: prompt },
        { role: "user", content: query }
      ])
    rescue StandardError => e
      Rails.logger.error("[Llm::AnswerGenerator] Generation failed: #{e.message}")
      fallback_answer(sources)
    end

    private

    def format_sources(sources)
      sources.first(MAX_SOURCES).each_with_index.map do |source, idx|
        content = truncate_content(source[:content] || source["content"])
        date = source[:created_at] || source["created_at"]
        formatted_date = format_date(date)

        "[#{idx + 1}] (#{formatted_date}): #{content}"
      end.join("\n\n")
    end

    def truncate_content(content)
      return "" if content.blank?

      content = content.to_s.strip
      return content if content.length <= MAX_CONTENT_LENGTH

      content[0, MAX_CONTENT_LENGTH] + "..."
    end

    def format_date(date)
      case date
      when Date, Time, DateTime
        date.strftime("%Y-%m-%d")
      when String
        date
      else
        "дата неизвестна"
      end
    end

    def no_results_answer
      "Не нашёл подходящих записей по вашему запросу."
    end

    def fallback_answer(sources)
      count = sources.size
      "Найдено #{count} #{pluralize_entries(count)}. Не удалось сгенерировать подробный ответ."
    end

    def pluralize_entries(count)
      case count % 10
      when 1
        count % 100 == 11 ? "записей" : "запись"
      when 2, 3, 4
        (count % 100).between?(12, 14) ? "записей" : "записи"
      else
        "записей"
      end
    end
  end
end
