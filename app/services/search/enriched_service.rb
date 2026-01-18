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

    def search(parsed_query:, limit: 10, timezone: "UTC")
      @timezone = ActiveSupport::TimeZone[timezone] || ActiveSupport::TimeZone["UTC"]
      filters = parsed_query[:filters] || {}
      search_terms = collect_search_terms(parsed_query[:search_terms], filters)

      # If no search terms but has date_range, return all entries for that period
      if search_terms.empty?
        return search_by_date_only(filters[:date_range], limit)
      end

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

    # Search by date only when no specific terms provided
    # "Что я делал вчера?" → returns all entries from yesterday
    def search_by_date_only(date_range, limit)
      return { entry_ids: [], method: "date_only" } unless date_range

      scope = Entry.all
      scope = apply_date_filter_to_entries(scope, date_range)
      entry_ids = scope.order(created_at: :desc).limit(limit).pluck(:id)

      {
        entry_ids: entry_ids,
        method: "date_only"
      }
    end

    private

    def extract_entities(content, llm_result: nil)
      # Use provided LLM result or extract fresh
      llm_result ||= Llm::EntityExtractor.extract(content)

      {
        persons: llm_result.persons.map do |p|
          { original: p[:original] || p[:name], canonical: p[:name].downcase }
        end,
        topics: llm_result.topics.map do |t|
          { original: t[:name], canonical: t[:name].downcase }
        end,
        actions: llm_result.actions.map do |a|
          { original: a[:original] || a[:action], canonical: a[:action].downcase }
        end,
        places: llm_result.places.map do |p|
          { original: p[:name], canonical: p[:name].downcase }
        end
      }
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
        synonyms = Synonym.expand(term)
        expanded.concat(synonyms)
      end
      expanded.uniq
    end

    def apply_date_filter(scope, date_range)
      return scope unless date_range.is_a?(Hash) && date_range[:type] == "absolute"

      # Convert dates from user timezone to UTC for database query
      if date_range[:from]
        from_utc = convert_to_utc(date_range[:from], start_of_day: true)
        scope = scope.where("entries.created_at >= ?", from_utc)
      end

      if date_range[:to]
        to_utc = convert_to_utc(date_range[:to], start_of_day: false)
        scope = scope.where("entries.created_at <= ?", to_utc)
      end

      scope
    end

    # Apply date filter directly to Entry model (without join)
    def apply_date_filter_to_entries(scope, date_range)
      return scope unless date_range.is_a?(Hash) && date_range[:type] == "absolute"

      if date_range[:from]
        from_utc = convert_to_utc(date_range[:from], start_of_day: true)
        scope = scope.where("created_at >= ?", from_utc)
      end

      if date_range[:to]
        to_utc = convert_to_utc(date_range[:to], start_of_day: false)
        scope = scope.where("created_at <= ?", to_utc)
      end

      scope
    end

    # Convert date in user's timezone to UTC
    # start_of_day: true → 00:00:00 in user's timezone
    # start_of_day: false → 23:59:59.999999 in user's timezone
    def convert_to_utc(date, start_of_day:)
      return nil unless date

      time_in_tz = if start_of_day
        @timezone.local(date.year, date.month, date.day, 0, 0, 0)
      else
        @timezone.local(date.year, date.month, date.day, 23, 59, 59)
      end

      time_in_tz.utc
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
