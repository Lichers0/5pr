# frozen_string_literal: true

class CreateEntryEntities < ActiveRecord::Migration[8.1]
  def change
    create_table :entry_entities do |t|
      t.references :entry, null: false, foreign_key: { on_delete: :cascade }
      t.string :entity_type, null: false
      t.string :canonical, null: false
      t.string :original
      t.float :confidence, default: 1.0
      t.timestamp :created_at, default: -> { "CURRENT_TIMESTAMP" }
    end

    add_index :entry_entities, [:entity_type, :canonical]
  end
end
