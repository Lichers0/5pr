# frozen_string_literal: true

class EntriesController < ApplicationController
  def show
    entry = Entry.includes(:entry_enrichment, :entry_embedding, :entry_entities, :graph_nodes)
                 .find(params[:id])

    render inertia: "entries/show", props: {
      entry: serialize_entry(entry),
      debug: serialize_debug(entry)
    }
  rescue ActiveRecord::RecordNotFound
    redirect_to root_path
  end

  def create
    @entry = Entry.new(content: params[:content])

    if @entry.save
      redirect_to root_path
    else
      render json: { errors: @entry.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def serialize_entry(entry)
    {
      id: entry.id,
      title: entry.title,
      content: entry.content,
      preview: entry.preview,
      tags: entry.tags || [],
      sentiment: entry.sentiment || "neutral",
      structured_text: entry.structured_text || [],
      created_at: entry.created_at.iso8601
    }
  end

  def serialize_debug(entry)
    enrichment = entry.entry_enrichment
    entities_by_type = entry.entry_entities.group_by(&:entity_type)

    {
      enrichment: enrichment ? {
        context_summary: enrichment.context_summary,
        missing_info: enrichment.missing_info,
        possible_questions: enrichment.possible_questions,
        processed_at: enrichment.processed_at&.iso8601
      } : nil,
      entities: {
        persons: entities_by_type["person"]&.map { |e| { name: e.canonical, original: e.original } } || [],
        topics: entities_by_type["topic"]&.map { |e| { name: e.canonical, confidence: e.confidence } } || [],
        actions: entities_by_type["action"]&.map { |e| { action: e.canonical, original: e.original } } || [],
        places: entities_by_type["place"]&.map { |e| { name: e.canonical, original: e.original } } || [],
        dates: entities_by_type["date"]&.map { |e| { value: e.canonical, original: e.original } } || []
      },
      graph_nodes: entry.graph_nodes.map { |n| { type: n.node_type, name: n.name } },
      has_embedding: entry.entry_embedding.present?
    }
  end
end
