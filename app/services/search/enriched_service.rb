# frozen_string_literal: true

module Search
  class EnrichedService
    # Process entry with LLM entity extraction
    # @param entry [Entry] Entry to process
    # @param llm_result [Llm::EntityExtractor::Result, nil] Pre-extracted entities (optional, for optimization)
    def process(entry, llm_result: nil)
      extracted = extract_entities(entry.content, llm_result: llm_result)
      save_entities(entry, extracted)
      save_enrichment(entry)
    end

    def search(parsed_query:, limit: 10)
      filters = parsed_query[:filters] || {}
      search_terms = collect_search_terms(parsed_query[:search_terms], filters)

      return { entry_ids: [], method: "canonical_match" } if search_terms.empty?

      # Expand terms with synonyms
      expanded_terms = expand_with_synonyms(search_terms)

      scope = EntryEntity
        .joins(:entry)
        .where(canonical: expanded_terms)

      # Apply date filter from parsed_query
      scope = apply_date_filter(scope, filters[:date_range])

      entry_ids = scope.distinct.pluck(:entry_id).first(limit)

      {
        entry_ids: entry_ids,
        method: "canonical_match"
      }
    end

    private

    def extract_entities(content, llm_result: nil)
      # Use provided LLM result or extract fresh
      llm_result ||= Llm::EntityExtractor.extract(content)

      {
        persons: llm_result.persons.map do |p|
          { original: p[:original] || p[:name], canonical: p[:name] }
        end,
        topics: llm_result.topics.map do |t|
          { original: t[:name], canonical: canonicalize_topic(t[:name]) }
        end,
        actions: llm_result.actions.map do |a|
          { original: a[:original] || a[:action], canonical: a[:action] }
        end,
        places: llm_result.places.map do |p|
          { original: p[:name], canonical: p[:name].downcase }
        end
      }
    end

    def canonicalize_topic(topic)
      # First try canonical dictionary, then use topic as-is
      CanonicalTerm.normalize(topic.downcase)
    end

    def collect_search_terms(search_terms, filters)
      terms = []
      terms.concat(search_terms) if search_terms.is_a?(Array)
      terms.concat(filters[:persons] || [])
      terms.concat(filters[:topics] || [])
      terms.concat(filters[:places] || [])
      terms.concat(filters[:actions] || [])
      terms.map(&:downcase).uniq
    end

    def expand_with_synonyms(terms)
      expanded = terms.dup
      terms.each do |term|
        synonyms = CanonicalTerm.expand(term)
        expanded.concat(synonyms)
      end
      expanded.uniq
    end

    def apply_date_filter(scope, date_range)
      return scope unless date_range.is_a?(Hash)

      case date_range[:type]
      when "relative"
        apply_relative_date_filter(scope, date_range[:value])
      when "absolute"
        scope = scope.where("entries.created_at >= ?", date_range[:from]) if date_range[:from]
        scope = scope.where("entries.created_at <= ?", date_range[:to]) if date_range[:to]
        scope
      else
        scope
      end
    end

    def apply_relative_date_filter(scope, value)
      case value
      when "today"
        scope.where("entries.created_at >= ?", Time.current.beginning_of_day)
      when "yesterday"
        scope.where("entries.created_at >= ?", 1.day.ago.beginning_of_day)
             .where("entries.created_at < ?", Time.current.beginning_of_day)
      when "last_week"
        scope.where("entries.created_at >= ?", 1.week.ago.beginning_of_day)
      when "last_month"
        scope.where("entries.created_at >= ?", 1.month.ago.beginning_of_day)
      when "last_year"
        scope.where("entries.created_at >= ?", 1.year.ago.beginning_of_day)
      else
        scope
      end
    end

    def save_entities(entry, extracted)
      extracted.each do |entity_type, entities|
        entities.each do |entity|
          entry.entry_entities.find_or_create_by!(
            entity_type: entity_type.to_s.singularize,
            canonical: entity[:canonical],
            original: entity[:original]
          )
        end
      end
    end

    def save_enrichment(entry)
      entry.create_entry_enrichment!(
        processed_at: Time.current,
        llm_model: Llm::Client::DEFAULT_MODEL
      )
    end
  end
end
