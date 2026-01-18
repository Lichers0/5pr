# frozen_string_literal: true

class CreateGraphNodeEdges < ActiveRecord::Migration[8.1]
  def change
    create_table :graph_node_edges do |t|
      t.references :from_node, null: false, foreign_key: { to_table: :graph_nodes, on_delete: :cascade }
      t.references :to_node, null: false, foreign_key: { to_table: :graph_nodes, on_delete: :cascade }
      t.string :relation, null: false
      t.float :weight, default: 1.0
      t.timestamp :created_at, default: -> { "CURRENT_TIMESTAMP" }
    end

    add_index :graph_node_edges, [:from_node_id, :to_node_id, :relation], unique: true, name: "idx_node_edges_unique"
  end
end
