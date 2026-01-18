# frozen_string_literal: true

class GraphEntryEdge < ApplicationRecord
  belongs_to :entry
  belongs_to :graph_node

  validates :relation, presence: true

  scope :mentions, -> { where(relation: "mentions") }
  scope :about, -> { where(relation: "about") }
  scope :with_date, -> { where.not(event_date: nil) }
end
