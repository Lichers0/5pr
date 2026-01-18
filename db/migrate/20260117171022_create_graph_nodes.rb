# frozen_string_literal: true

class CreateGraphNodes < ActiveRecord::Migration[8.1]
  def change
    create_table :graph_nodes do |t|
      t.string :node_type, null: false
      t.string :name, null: false
      t.string :name_normalized, null: false
      t.jsonb :properties, default: {}
      t.integer :mention_count, default: 1
      t.timestamps
    end

    add_index :graph_nodes, :node_type
    add_index :graph_nodes, :name_normalized
    add_index :graph_nodes, [:node_type, :name_normalized], unique: true
  end
end
