# frozen_string_literal: true

module Search
  class GraphService
    # Process entry and create graph nodes/edges
    # @param entry [Entry] Entry to process
    # @param created_at [Time, Date, nil] Reference date for relative dates
    # @param llm_result [Llm::EntityExtractor::Result, nil] Pre-extracted entities (optional, for optimization)
    def process(entry, created_at: nil, llm_result: nil)
      extracted = extract_graph_data(entry.content, llm_result: llm_result)
      event_date = resolve_event_date(extracted[:date_reference], created_at || entry.created_at)

      # Create person nodes
      extracted[:persons].each do |person|
        node = find_or_create_node("person", person[:name])
        create_edge(entry, node, "mentions", event_date, person[:original])
      end

      # Create topic nodes
      extracted[:topics].each do |topic|
        node = find_or_create_node("topic", topic[:name])
        create_edge(entry, node, "about", event_date, topic[:name])
      end

      # Create place nodes
      extracted[:places].each do |place|
        node = find_or_create_node("place", place[:name])
        create_edge(entry, node, "at", event_date, place[:name])
      end
    end

    def search(parsed_query:, limit: 10)
      filters = parsed_query[:filters] || {}
      terms = collect_search_terms(parsed_query[:search_terms], filters)

      return { entry_ids: [], paths: [] } if terms.empty?

      scope = GraphNode.where("name_normalized IN (?)", terms.map(&:downcase))
      node_ids = scope.pluck(:id)

      return { entry_ids: [], paths: [] } if node_ids.empty?

      edge_scope = GraphEntryEdge.where(graph_node_id: node_ids).joins(:entry)
      edge_scope = apply_date_filter(edge_scope, filters[:date_range])

      entry_ids = edge_scope.distinct.pluck(:entry_id).first(limit)

      {
        entry_ids: entry_ids,
        paths: ["node→entry"]
      }
    end

    private

    def extract_graph_data(content, llm_result: nil)
      # Use provided LLM result or extract fresh
      llm_result ||= Llm::EntityExtractor.extract(content)

      {
        persons: llm_result.persons.map do |p|
          { name: p[:name], original: p[:original] || p[:name], role: p[:role] }
        end,
        topics: llm_result.topics.map do |t|
          { name: t[:name], confidence: t[:confidence] }
        end,
        places: llm_result.places.map do |p|
          { name: p[:name], type: p[:type] }
        end,
        date_reference: llm_result.date_reference
      }
    end

    def resolve_event_date(date_ref, reference_date)
      return nil unless date_ref.is_a?(Hash)

      reference = reference_date.to_date
      case date_ref[:type]
      when "today" then reference
      when "yesterday" then reference - 1.day
      when "day_before_yesterday" then reference - 2.days
      when "this_week" then reference # Approximate
      end
    end

    def find_or_create_node(type, name)
      GraphNode.find_or_create_by!(node_type: type, name_normalized: name.downcase) do |node|
        node.name = name
      end
    rescue ActiveRecord::RecordNotUnique
      GraphNode.find_by!(node_type: type, name_normalized: name.downcase)
    end

    def create_edge(entry, node, relation, event_date, original_text)
      GraphEntryEdge.create!(
        entry: entry,
        graph_node: node,
        relation: relation,
        event_date: event_date,
        original_text: original_text
      )

      node.increment!(:mention_count)
    end

    def collect_search_terms(search_terms, filters)
      terms = []
      terms.concat(search_terms) if search_terms.is_a?(Array)
      terms.concat(filters[:persons] || [])
      terms.concat(filters[:topics] || [])
      terms.concat(filters[:places] || [])
      terms.concat(filters[:actions] || [])
      terms.uniq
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
  end
end
