# frozen_string_literal: true

class Entry < ApplicationRecord
  SENTIMENTS = %w[positive neutral negative].freeze

  has_many :entry_entities, dependent: :destroy
  has_one :entry_enrichment, dependent: :destroy
  has_one :entry_embedding, dependent: :destroy
  has_many :graph_entry_edges, dependent: :destroy
  has_many :graph_nodes, through: :graph_entry_edges

  validates :content, presence: true
  validates :sentiment, inclusion: { in: SENTIMENTS }, allow_nil: true

  after_create_commit :schedule_analysis
  after_create_commit :schedule_processing

  scope :ordered, -> { order(created_at: :desc) }
  scope :in_date_range, ->(start_date, end_date) {
    where(created_at: start_date.beginning_of_day..end_date.end_of_day) if start_date && end_date
  }
  scope :in_date_range_with_timezone, ->(start_date, end_date, timezone) {
    return none unless start_date && end_date

    # Convert local dates to UTC for database query
    start_utc = timezone.local(start_date.year, start_date.month, start_date.day, 0, 0, 0).utc
    end_utc = timezone.local(end_date.year, end_date.month, end_date.day, 23, 59, 59).utc
    where(created_at: start_utc..end_utc)
  }

  # Generate preview from content (first 150 chars)
  def preview
    content&.truncate(150)
  end

  # Check if entry has been analyzed by LLM
  def analyzed?
    title.present?
  end

  private

  def schedule_analysis
    AnalyzeEntryJob.perform_later(id)
  end

  def schedule_processing
    ProcessEntryJob.perform_later(id)
  end
end
