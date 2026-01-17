# frozen_string_literal: true

class EntriesController < ApplicationController
  def show
    entry = Entry.find(params[:id])

    render inertia: "entries/show", props: {
      entry: serialize_entry(entry)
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
end
