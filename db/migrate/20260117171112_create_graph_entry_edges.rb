# frozen_string_literal: true

class CreateGraphEntryEdges < ActiveRecord::Migration[8.1]
  def change
    create_table :graph_entry_edges do |t|
      t.references :entry, null: false, foreign_key: { on_delete: :cascade }
      t.references :graph_node, null: false, foreign_key: { on_delete: :cascade }
      t.string :relation, null: false
      t.date :event_date
      t.date :event_date_end
      t.string :original_text
      t.float :confidence, default: 1.0
      t.timestamp :created_at, default: -> { "CURRENT_TIMESTAMP" }
    end

    add_index :graph_entry_edges, :event_date
  end
end
