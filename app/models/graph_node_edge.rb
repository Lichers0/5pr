# frozen_string_literal: true

class GraphNodeEdge < ApplicationRecord
  belongs_to :from_node, class_name: "GraphNode"
  belongs_to :to_node, class_name: "GraphNode"

  validates :relation, presence: true
  validates :from_node_id, uniqueness: { scope: [:to_node_id, :relation] }
end
