# frozen_string_literal: true

module Llm
  # Extracts structured entities from entry content for search indexing
  class EntityExtractor
    Result = Data.define(:persons, :topics, :actions, :date_reference, :places) do
      def to_h
        {
          persons: persons,
          topics: topics,
          actions: actions,
          date_reference: date_reference,
          places: places
        }
      end
    end

    class << self
      def extract(content)
        new.extract(content)
      end
    end

    def extract(content)
      return empty_result if content.blank?

      response = Client.json_chat([
        { role: "system", content: PromptLoader.load(:entity_extractor) },
        { role: "user", content: content }
      ])

      build_result(response)
    rescue StandardError => e
      Rails.logger.error("[Llm::EntityExtractor] Extraction failed: #{e.message}")
      empty_result
    end

    private

    def build_result(response)
      Result.new(
        persons: normalize_persons(response["persons"]),
        topics: normalize_topics(response["topics"]),
        actions: normalize_actions(response["actions"]),
        date_reference: normalize_date_reference(response["date_reference"]),
        places: normalize_places(response["places"])
      )
    end

    def normalize_persons(persons)
      return [] unless persons.is_a?(Array)

      persons.map do |p|
        next unless p.is_a?(Hash) && p["name"].present?

        {
          name: p["name"].to_s.strip,
          original: p["original"]&.to_s,
          role: p["role"]&.to_s
        }
      end.compact.uniq { |p| p[:name].downcase }
    end

    def normalize_topics(topics)
      return [] unless topics.is_a?(Array)

      topics.map do |t|
        next unless t.is_a?(Hash) && t["name"].present?

        {
          name: t["name"].to_s.strip.downcase,
          confidence: [t["confidence"].to_f, 1.0].min
        }
      end.compact.uniq { |t| t[:name] }
    end

    def normalize_actions(actions)
      return [] unless actions.is_a?(Array)

      actions.map do |a|
        next unless a.is_a?(Hash) && a["action"].present?

        {
          action: a["action"].to_s.strip.downcase,
          original: a["original"]&.to_s
        }
      end.compact.uniq { |a| a[:action] }
    end

    def normalize_date_reference(date_ref)
      return nil unless date_ref.is_a?(Hash)

      type = date_ref["type"]&.to_s
      valid_types = %w[today yesterday day_before_yesterday this_week specific]

      return nil unless valid_types.include?(type)

      {
        type: type,
        original: date_ref["original"]&.to_s
      }
    end

    def normalize_places(places)
      return [] unless places.is_a?(Array)

      places.map do |p|
        next unless p.is_a?(Hash) && p["name"].present?

        {
          name: p["name"].to_s.strip,
          type: p["type"]&.to_s&.downcase
        }
      end.compact.uniq { |p| p[:name].downcase }
    end

    def empty_result
      Result.new(persons: [], topics: [], actions: [], date_reference: nil, places: [])
    end
  end
end
