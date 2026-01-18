# frozen_string_literal: true

class CreateEntryEnrichments < ActiveRecord::Migration[8.1]
  def change
    create_table :entry_enrichments do |t|
      t.references :entry, null: false, foreign_key: { on_delete: :cascade }, index: { unique: true }
      t.jsonb :missing_info, default: []
      t.jsonb :possible_questions, default: []
      t.text :context_summary
      t.timestamp :processed_at
      t.string :llm_model
    end
  end
end
