# frozen_string_literal: true

class CreateEntryEmbeddings < ActiveRecord::Migration[8.1]
  def change
    create_table :entry_embeddings do |t|
      t.references :entry, null: false, foreign_key: { on_delete: :cascade }, index: { unique: true }
      t.vector :embedding, limit: 1536, null: false
      t.string :embedding_model, null: false, default: "text-embedding-3-small"
      t.timestamp :created_at, default: -> { "CURRENT_TIMESTAMP" }
    end

    add_index :entry_embeddings, :embedding, using: :hnsw, opclass: :vector_cosine_ops
  end
end
