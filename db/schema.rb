# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_01_17_171344) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"
  enable_extension "vector"

  create_table "canonical_terms", force: :cascade do |t|
    t.string "canonical", null: false
    t.datetime "created_at", null: false
    t.string "term", null: false
    t.datetime "updated_at", null: false
    t.index ["canonical", "term"], name: "index_canonical_terms_on_canonical_and_term", unique: true
    t.index ["term"], name: "index_canonical_terms_on_term"
  end

  create_table "entries", force: :cascade do |t|
    t.text "content", null: false
    t.datetime "created_at", null: false
    t.string "sentiment", default: "neutral"
    t.json "structured_text", default: []
    t.json "tags", default: []
    t.string "title"
    t.datetime "updated_at", null: false
  end

  create_table "entry_embeddings", force: :cascade do |t|
    t.datetime "created_at", precision: nil, default: -> { "CURRENT_TIMESTAMP" }
    t.vector "embedding", limit: 1536, null: false
    t.string "embedding_model", default: "text-embedding-3-small", null: false
    t.bigint "entry_id", null: false
    t.index ["embedding"], name: "index_entry_embeddings_on_embedding", opclass: :vector_cosine_ops, using: :hnsw
    t.index ["entry_id"], name: "index_entry_embeddings_on_entry_id", unique: true
  end

  create_table "entry_enrichments", force: :cascade do |t|
    t.text "context_summary"
    t.bigint "entry_id", null: false
    t.string "llm_model"
    t.jsonb "missing_info", default: []
    t.jsonb "possible_questions", default: []
    t.datetime "processed_at", precision: nil
    t.index ["entry_id"], name: "index_entry_enrichments_on_entry_id", unique: true
  end

  create_table "entry_entities", force: :cascade do |t|
    t.string "canonical", null: false
    t.float "confidence", default: 1.0
    t.datetime "created_at", precision: nil, default: -> { "CURRENT_TIMESTAMP" }
    t.string "entity_type", null: false
    t.bigint "entry_id", null: false
    t.string "original"
    t.index ["entity_type", "canonical"], name: "index_entry_entities_on_entity_type_and_canonical"
    t.index ["entry_id"], name: "index_entry_entities_on_entry_id"
  end

  create_table "graph_entry_edges", force: :cascade do |t|
    t.float "confidence", default: 1.0
    t.datetime "created_at", precision: nil, default: -> { "CURRENT_TIMESTAMP" }
    t.bigint "entry_id", null: false
    t.date "event_date"
    t.date "event_date_end"
    t.bigint "graph_node_id", null: false
    t.string "original_text"
    t.string "relation", null: false
    t.index ["entry_id"], name: "index_graph_entry_edges_on_entry_id"
    t.index ["event_date"], name: "index_graph_entry_edges_on_event_date"
    t.index ["graph_node_id"], name: "index_graph_entry_edges_on_graph_node_id"
  end

  create_table "graph_node_edges", force: :cascade do |t|
    t.datetime "created_at", precision: nil, default: -> { "CURRENT_TIMESTAMP" }
    t.bigint "from_node_id", null: false
    t.string "relation", null: false
    t.bigint "to_node_id", null: false
    t.float "weight", default: 1.0
    t.index ["from_node_id", "to_node_id", "relation"], name: "idx_node_edges_unique", unique: true
    t.index ["from_node_id"], name: "index_graph_node_edges_on_from_node_id"
    t.index ["to_node_id"], name: "index_graph_node_edges_on_to_node_id"
  end

  create_table "graph_nodes", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "mention_count", default: 1
    t.string "name", null: false
    t.string "name_normalized", null: false
    t.string "node_type", null: false
    t.jsonb "properties", default: {}
    t.datetime "updated_at", null: false
    t.index ["name_normalized"], name: "index_graph_nodes_on_name_normalized"
    t.index ["node_type", "name_normalized"], name: "index_graph_nodes_on_node_type_and_name_normalized", unique: true
    t.index ["node_type"], name: "index_graph_nodes_on_node_type"
  end

  add_foreign_key "entry_embeddings", "entries", on_delete: :cascade
  add_foreign_key "entry_enrichments", "entries", on_delete: :cascade
  add_foreign_key "entry_entities", "entries", on_delete: :cascade
  add_foreign_key "graph_entry_edges", "entries", on_delete: :cascade
  add_foreign_key "graph_entry_edges", "graph_nodes", on_delete: :cascade
  add_foreign_key "graph_node_edges", "graph_nodes", column: "from_node_id", on_delete: :cascade
  add_foreign_key "graph_node_edges", "graph_nodes", column: "to_node_id", on_delete: :cascade
end
