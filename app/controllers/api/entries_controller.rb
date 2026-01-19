# frozen_string_literal: true

module Api
  class EntriesController < ApplicationController
    DEFAULT_PER_PAGE = 20
    MAX_PER_PAGE = 100

    def index
      entries = Entry.ordered

      # Apply date filter if provided
      if params[:start_date].present? && params[:end_date].present?
        start_date = Date.parse(params[:start_date])
        end_date = Date.parse(params[:end_date])
        timezone = ActiveSupport::TimeZone[params[:timezone]] || ActiveSupport::TimeZone["UTC"]
        entries = entries.in_date_range_with_timezone(start_date, end_date, timezone)
      end

      # Pagination
      page = [ params[:page].to_i, 1 ].max
      per_page = [ [ params[:per_page].to_i, DEFAULT_PER_PAGE ].max, MAX_PER_PAGE ].min
      total_count = entries.count
      total_pages = (total_count.to_f / per_page).ceil

      entries = entries.offset((page - 1) * per_page).limit(per_page)

      render json: {
        entries: entries.map { |e| serialize_entry(e) },
        meta: {
          current_page: page,
          total_pages: total_pages,
          total_count: total_count,
          has_next_page: page < total_pages
        }
      }
    end

    def show
      entry = Entry.find(params[:id])
      render json: { entry: serialize_entry(entry) }
    rescue ActiveRecord::RecordNotFound
      render json: { error: "Entry not found" }, status: :not_found
    end

    def update
      entry = Entry.find(params[:id])

      if entry.update(entry_params)
        render json: { entry: serialize_entry(entry) }
      else
        render json: { errors: entry.errors.full_messages }, status: :unprocessable_entity
      end
    rescue ActiveRecord::RecordNotFound
      render json: { error: "Entry not found" }, status: :not_found
    end

    private

    def entry_params
      params.require(:entry).permit(:content, :title, :sentiment, :created_at, tags: [], structured_text: [])
    end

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
end
