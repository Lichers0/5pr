# frozen_string_literal: true

class GraphNode < ApplicationRecord
  has_many :graph_entry_edges, dependent: :destroy
  has_many :entries, through: :graph_entry_edges
  has_many :outgoing_edges, class_name: "GraphNodeEdge", foreign_key: :from_node_id, dependent: :destroy
  has_many :incoming_edges, class_name: "GraphNodeEdge", foreign_key: :to_node_id, dependent: :destroy

  validates :node_type, presence: true
  validates :name, presence: true
  validates :name_normalized, presence: true, uniqueness: { scope: :node_type }

  before_validation :set_name_normalized

  scope :persons, -> { where(node_type: "person") }
  scope :topics, -> { where(node_type: "topic") }
  scope :projects, -> { where(node_type: "project") }
  scope :places, -> { where(node_type: "place") }

  private

  def set_name_normalized
    self.name_normalized = name&.downcase&.strip
  end
end
