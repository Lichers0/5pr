# frozen_string_literal: true

class Entry < ApplicationRecord
  SENTIMENTS = %w[positive neutral negative].freeze

  validates :content, presence: true
  validates :sentiment, inclusion: { in: SENTIMENTS }, allow_nil: true

  after_create_commit :schedule_analysis

  scope :ordered, -> { order(created_at: :desc) }
  scope :in_date_range, ->(start_date, end_date) {
    where(created_at: start_date.beginning_of_day..end_date.end_of_day) if start_date && end_date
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
end
