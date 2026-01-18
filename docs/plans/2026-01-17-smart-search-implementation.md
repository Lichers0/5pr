# Smart Search Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement multi-strategy search system (Enriched, Embeddings, Graph) for voice notes with comparison capabilities.

**Architecture:** Three isolated search services process entries independently. Search orchestrator runs all strategies in parallel, merges results, and LLM generates final answer.

**Tech Stack:** Rails 8.1, PostgreSQL 16 + pgvector, OpenAI text-embedding-3-small, Docker

---

## Phase 1: Infrastructure

### Task 1.1: Add Docker Compose for PostgreSQL

**Files:**
- Create: `docker-compose.yml`

**Step 1: Create docker-compose.yml**

```yaml
services:
  postgres:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_DB: voice_notes_development
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d voice_notes_development"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

**Step 2: Start PostgreSQL**

Run: `docker-compose up -d`
Expected: Container starts, healthcheck passes

**Step 3: Verify connection**

Run: `docker-compose exec postgres psql -U app -d voice_notes_development -c "SELECT 1"`
Expected: Returns "1"

**Step 4: Commit**

```bash
git add docker-compose.yml
git commit -m "infra: add docker-compose for PostgreSQL with pgvector"
```

---

### Task 1.2: Configure Rails for PostgreSQL

**Files:**
- Modify: `Gemfile`
- Modify: `config/database.yml`

**Step 1: Update Gemfile**

Replace `gem "sqlite3"` with:

```ruby
gem "pg", "~> 1.5"
```

**Step 2: Run bundle install**

Run: `bundle install`
Expected: pg gem installed successfully

**Step 3: Update database.yml**

```yaml
default: &default
  adapter: postgresql
  encoding: unicode
  pool: <%= ENV.fetch("RAILS_MAX_THREADS") { 5 } %>
  host: localhost
  port: 5432
  username: app
  password: secret

development:
  <<: *default
  database: voice_notes_development

test:
  <<: *default
  database: voice_notes_test
```

**Step 4: Create databases**

Run: `bin/rails db:create`
Expected: Databases created

**Step 5: Commit**

```bash
git add Gemfile Gemfile.lock config/database.yml
git commit -m "infra: switch from SQLite to PostgreSQL"
```

---

### Task 1.3: Enable pgvector Extension

**Files:**
- Create: `db/migrate/XXXXXX_enable_pgvector.rb`

**Step 1: Generate migration**

Run: `bin/rails generate migration EnablePgvector`

**Step 2: Write migration**

```ruby
# frozen_string_literal: true

class EnablePgvector < ActiveRecord::Migration[8.1]
  def change
    enable_extension "vector"
  end
end
```

**Step 3: Run migration**

Run: `bin/rails db:migrate`
Expected: Migration successful

**Step 4: Verify extension**

Run: `bin/rails runner "puts ActiveRecord::Base.connection.execute(\"SELECT extname FROM pg_extension WHERE extname = 'vector'\").first"`
Expected: Returns "vector"

**Step 5: Commit**

```bash
git add db/migrate/*_enable_pgvector.rb db/schema.rb
git commit -m "infra: enable pgvector extension"
```

---

### Task 1.4: Migrate Entries Table to PostgreSQL

**Files:**
- Create: `db/migrate/XXXXXX_create_entries_pg.rb`

**Step 1: Generate migration**

Run: `bin/rails generate migration CreateEntriesPg`

**Step 2: Write migration**

```ruby
# frozen_string_literal: true

class CreateEntriesPg < ActiveRecord::Migration[8.1]
  def change
    create_table :entries do |t|
      t.text :content, null: false
      t.string :title
      t.string :sentiment, default: "neutral"
      t.jsonb :structured_text, default: []
      t.jsonb :tags, default: []
      t.timestamps
    end
  end
end
```

**Step 3: Run migration**

Run: `bin/rails db:migrate`
Expected: Migration successful

**Step 4: Verify table**

Run: `bin/rails runner "puts Entry.column_names.join(', ')"`
Expected: Lists all columns

**Step 5: Commit**

```bash
git add db/migrate/*_create_entries_pg.rb db/schema.rb
git commit -m "infra: create entries table for PostgreSQL"
```

---

## Phase 2: Strategy 1 - Enriched

### Task 2.1: Create Entry Entities Table

**Files:**
- Create: `db/migrate/XXXXXX_create_entry_entities.rb`
- Create: `app/models/entry_entity.rb`
- Create: `test/models/entry_entity_test.rb`

**Step 1: Write failing test**

```ruby
# test/models/entry_entity_test.rb
# frozen_string_literal: true

require "test_helper"

class EntryEntityTest < ActiveSupport::TestCase
  test "validates presence of entity_type" do
    entity = EntryEntity.new(entry: entries(:one), canonical: "test")
    assert_not entity.valid?
    assert_includes entity.errors[:entity_type], "can't be blank"
  end

  test "validates presence of canonical" do
    entity = EntryEntity.new(entry: entries(:one), entity_type: "topic")
    assert_not entity.valid?
    assert_includes entity.errors[:canonical], "can't be blank"
  end

  test "valid with all required attributes" do
    entity = EntryEntity.new(
      entry: entries(:one),
      entity_type: "topic",
      canonical: "питание",
      original: "обед"
    )
    assert entity.valid?
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/models/entry_entity_test.rb`
Expected: FAIL - EntryEntity not defined

**Step 3: Generate migration**

Run: `bin/rails generate migration CreateEntryEntities`

**Step 4: Write migration**

```ruby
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

    add_index :entry_entities, :entry_id
    add_index :entry_entities, [:entity_type, :canonical]
  end
end
```

**Step 5: Run migration**

Run: `bin/rails db:migrate`

**Step 6: Create model**

```ruby
# app/models/entry_entity.rb
# frozen_string_literal: true

class EntryEntity < ApplicationRecord
  belongs_to :entry

  validates :entity_type, presence: true
  validates :canonical, presence: true

  scope :topics, -> { where(entity_type: "topic") }
  scope :persons, -> { where(entity_type: "person") }
  scope :actions, -> { where(entity_type: "action") }
end
```

**Step 7: Add association to Entry**

Add to `app/models/entry.rb`:

```ruby
has_many :entry_entities, dependent: :destroy
```

**Step 8: Create fixture**

Add to `test/fixtures/entries.yml`:

```yaml
one:
  content: "Test entry content"
  created_at: <%= Time.current %>
  updated_at: <%= Time.current %>
```

**Step 9: Run tests**

Run: `bin/rails test test/models/entry_entity_test.rb`
Expected: PASS

**Step 10: Commit**

```bash
git add db/migrate/*_create_entry_entities.rb db/schema.rb app/models/entry_entity.rb app/models/entry.rb test/models/entry_entity_test.rb test/fixtures/entries.yml
git commit -m "feat(enriched): add EntryEntity model"
```

---

### Task 2.2: Create Entry Enrichments Table

**Files:**
- Create: `db/migrate/XXXXXX_create_entry_enrichments.rb`
- Create: `app/models/entry_enrichment.rb`
- Create: `test/models/entry_enrichment_test.rb`

**Step 1: Write failing test**

```ruby
# test/models/entry_enrichment_test.rb
# frozen_string_literal: true

require "test_helper"

class EntryEnrichmentTest < ActiveSupport::TestCase
  test "belongs to entry" do
    enrichment = EntryEnrichment.new(entry: entries(:one))
    assert_equal entries(:one), enrichment.entry
  end

  test "entry_id is unique" do
    EntryEnrichment.create!(entry: entries(:one))
    duplicate = EntryEnrichment.new(entry: entries(:one))
    assert_not duplicate.valid?
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/models/entry_enrichment_test.rb`
Expected: FAIL

**Step 3: Generate and write migration**

```ruby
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
```

**Step 4: Run migration**

Run: `bin/rails db:migrate`

**Step 5: Create model**

```ruby
# app/models/entry_enrichment.rb
# frozen_string_literal: true

class EntryEnrichment < ApplicationRecord
  belongs_to :entry

  validates :entry_id, uniqueness: true
end
```

**Step 6: Add association to Entry**

Add to `app/models/entry.rb`:

```ruby
has_one :entry_enrichment, dependent: :destroy
```

**Step 7: Run tests**

Run: `bin/rails test test/models/entry_enrichment_test.rb`
Expected: PASS

**Step 8: Commit**

```bash
git add db/migrate/*_create_entry_enrichments.rb db/schema.rb app/models/entry_enrichment.rb app/models/entry.rb test/models/entry_enrichment_test.rb
git commit -m "feat(enriched): add EntryEnrichment model"
```

---

### Task 2.3: Create Canonical Dictionary Table

**Files:**
- Create: `db/migrate/XXXXXX_create_canonical_dictionary.rb`
- Create: `app/models/canonical_term.rb`
- Create: `db/seeds/canonical_terms.rb`

**Step 1: Generate and write migration**

```ruby
# frozen_string_literal: true

class CreateCanonicalDictionary < ActiveRecord::Migration[8.1]
  def change
    create_table :canonical_terms do |t|
      t.string :canonical, null: false
      t.string :term, null: false
      t.timestamps
    end

    add_index :canonical_terms, :term
    add_index :canonical_terms, [:canonical, :term], unique: true
  end
end
```

**Step 2: Run migration**

Run: `bin/rails db:migrate`

**Step 3: Create model**

```ruby
# app/models/canonical_term.rb
# frozen_string_literal: true

class CanonicalTerm < ApplicationRecord
  validates :canonical, presence: true
  validates :term, presence: true, uniqueness: { scope: :canonical }

  def self.normalize(word)
    find_by(term: word.downcase)&.canonical || word
  end
end
```

**Step 4: Create seed file**

```ruby
# db/seeds/canonical_terms.rb
# frozen_string_literal: true

CANONICAL_TERMS = {
  "питание" => %w[обед ужин завтрак кушать еда ланч перекус],
  "встреча" => %w[встретился встреча увиделся пересеклись созвон звонок разговор],
  "работа" => %w[проект задача рабочий офис коллега дедлайн],
  "здоровье" => %w[врач больница лекарство болезнь самочувствие],
  "покупки" => %w[купить магазин заказать покупка товар],
  "отдых" => %w[отпуск выходной релакс путешествие поездка]
}.freeze

CANONICAL_TERMS.each do |canonical, terms|
  terms.each do |term|
    CanonicalTerm.find_or_create_by!(canonical: canonical, term: term)
  end
end
```

**Step 5: Run seeds**

Run: `bin/rails runner "load 'db/seeds/canonical_terms.rb'"`
Expected: Terms created

**Step 6: Verify**

Run: `bin/rails runner "puts CanonicalTerm.normalize('обед')"`
Expected: "питание"

**Step 7: Commit**

```bash
git add db/migrate/*_create_canonical_dictionary.rb db/schema.rb app/models/canonical_term.rb db/seeds/canonical_terms.rb
git commit -m "feat(enriched): add CanonicalTerm model with seed data"
```

---

### Task 2.4: Create Enriched Service

**Files:**
- Create: `app/services/search/enriched_service.rb`
- Create: `test/services/search/enriched_service_test.rb`

**Step 1: Write failing test**

```ruby
# test/services/search/enriched_service_test.rb
# frozen_string_literal: true

require "test_helper"

class Search::EnrichedServiceTest < ActiveSupport::TestCase
  test "process extracts entities from content" do
    entry = Entry.create!(content: "Обедал с Петром в офисе")

    service = Search::EnrichedService.new
    service.process(entry)

    assert entry.entry_entities.exists?(entity_type: "person")
    assert entry.entry_enrichment.present?
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/services/search/enriched_service_test.rb`
Expected: FAIL

**Step 3: Create service**

```ruby
# app/services/search/enriched_service.rb
# frozen_string_literal: true

module Search
  class EnrichedService
    def process(entry)
      extracted = extract_entities(entry.content)
      save_entities(entry, extracted)
      save_enrichment(entry, extracted)
    end

    def search(query:, date_from: nil, date_to: nil, limit: 10)
      normalized_terms = normalize_query(query)

      scope = EntryEntity
        .joins(:entry)
        .where(canonical: normalized_terms)

      scope = scope.where("entries.created_at >= ?", date_from) if date_from
      scope = scope.where("entries.created_at <= ?", date_to) if date_to

      entry_ids = scope.distinct.pluck(:entry_id).first(limit)

      {
        entry_ids: entry_ids,
        method: "canonical_match"
      }
    end

    private

    def extract_entities(content)
      # TODO: Replace with actual LLM call
      {
        topics: [],
        persons: extract_names(content),
        actions: []
      }
    end

    def extract_names(content)
      content.scan(/[А-Я][а-я]+(?:ом|ым|ой|ем|ём)?/).map do |name|
        { original: name, canonical: name.gsub(/(?:ом|ым|ой|ем|ём)$/, "") }
      end
    end

    def normalize_query(query)
      words = query.downcase.split(/\s+/)
      words.map { |w| CanonicalTerm.normalize(w) }.uniq
    end

    def save_entities(entry, extracted)
      extracted.each do |entity_type, entities|
        entities.each do |entity|
          entry.entry_entities.find_or_create_by!(
            entity_type: entity_type.to_s.singularize,
            canonical: entity[:canonical],
            original: entity[:original]
          )
        end
      end
    end

    def save_enrichment(entry, extracted)
      entry.create_entry_enrichment!(
        processed_at: Time.current,
        llm_model: "stub"
      )
    end
  end
end
```

**Step 4: Run tests**

Run: `bin/rails test test/services/search/enriched_service_test.rb`
Expected: PASS

**Step 5: Commit**

```bash
git add app/services/search/enriched_service.rb test/services/search/enriched_service_test.rb
git commit -m "feat(enriched): add EnrichedService for processing and search"
```

---

## Phase 3: Strategy 2 - Embeddings

### Task 3.1: Add neighbor gem for pgvector

**Files:**
- Modify: `Gemfile`

**Step 1: Add gem**

Add to Gemfile:

```ruby
gem "neighbor", "~> 0.4"
```

**Step 2: Run bundle install**

Run: `bundle install`
Expected: neighbor gem installed

**Step 3: Commit**

```bash
git add Gemfile Gemfile.lock
git commit -m "deps: add neighbor gem for pgvector"
```

---

### Task 3.2: Create Entry Embeddings Table

**Files:**
- Create: `db/migrate/XXXXXX_create_entry_embeddings.rb`
- Create: `app/models/entry_embedding.rb`
- Create: `test/models/entry_embedding_test.rb`

**Step 1: Write failing test**

```ruby
# test/models/entry_embedding_test.rb
# frozen_string_literal: true

require "test_helper"

class EntryEmbeddingTest < ActiveSupport::TestCase
  test "validates presence of embedding" do
    embedding = EntryEmbedding.new(entry: entries(:one))
    assert_not embedding.valid?
    assert_includes embedding.errors[:embedding], "can't be blank"
  end

  test "entry_id is unique" do
    EntryEmbedding.create!(entry: entries(:one), embedding: Array.new(1536, 0.1))
    duplicate = EntryEmbedding.new(entry: entries(:one), embedding: Array.new(1536, 0.1))
    assert_not duplicate.valid?
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/models/entry_embedding_test.rb`
Expected: FAIL

**Step 3: Generate and write migration**

```ruby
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
```

**Step 4: Run migration**

Run: `bin/rails db:migrate`

**Step 5: Create model**

```ruby
# app/models/entry_embedding.rb
# frozen_string_literal: true

class EntryEmbedding < ApplicationRecord
  belongs_to :entry

  has_neighbors :embedding

  validates :embedding, presence: true
  validates :entry_id, uniqueness: true
end
```

**Step 6: Add association to Entry**

Add to `app/models/entry.rb`:

```ruby
has_one :entry_embedding, dependent: :destroy
```

**Step 7: Run tests**

Run: `bin/rails test test/models/entry_embedding_test.rb`
Expected: PASS

**Step 8: Commit**

```bash
git add db/migrate/*_create_entry_embeddings.rb db/schema.rb app/models/entry_embedding.rb app/models/entry.rb test/models/entry_embedding_test.rb
git commit -m "feat(embeddings): add EntryEmbedding model with pgvector"
```

---

### Task 3.3: Create Embeddings Service

**Files:**
- Create: `app/services/search/embeddings_service.rb`
- Create: `test/services/search/embeddings_service_test.rb`

**Step 1: Write failing test**

```ruby
# test/services/search/embeddings_service_test.rb
# frozen_string_literal: true

require "test_helper"

class Search::EmbeddingsServiceTest < ActiveSupport::TestCase
  test "process creates embedding for entry" do
    entry = Entry.create!(content: "Test content")

    service = Search::EmbeddingsService.new
    service.process(entry)

    assert entry.entry_embedding.present?
    assert_equal 1536, entry.entry_embedding.embedding.size
  end

  test "search returns similar entries" do
    entry1 = Entry.create!(content: "Обедал с другом")
    entry2 = Entry.create!(content: "Работал над проектом")

    service = Search::EmbeddingsService.new
    service.process(entry1)
    service.process(entry2)

    results = service.search(query: "еда с приятелем", limit: 5)

    assert_includes results[:entry_ids], entry1.id
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/services/search/embeddings_service_test.rb`
Expected: FAIL

**Step 3: Create service**

```ruby
# app/services/search/embeddings_service.rb
# frozen_string_literal: true

module Search
  class EmbeddingsService
    EMBEDDING_MODEL = "text-embedding-3-small"
    DIMENSIONS = 1536

    def process(entry)
      embedding = generate_embedding(entry.content)

      entry.create_entry_embedding!(
        embedding: embedding,
        embedding_model: EMBEDDING_MODEL
      )
    end

    def search(query:, date_from: nil, date_to: nil, limit: 10)
      query_embedding = generate_embedding(query)

      scope = EntryEmbedding.joins(:entry)
      scope = scope.where("entries.created_at >= ?", date_from) if date_from
      scope = scope.where("entries.created_at <= ?", date_to) if date_to

      results = scope.nearest_neighbors(:embedding, query_embedding, distance: "cosine").first(limit)

      {
        entry_ids: results.map(&:entry_id),
        distances: results.map(&:neighbor_distance)
      }
    end

    private

    def generate_embedding(text)
      # TODO: Replace with actual OpenAI API call
      # For now, return deterministic fake embedding based on text hash
      seed = text.hash
      Random.new(seed).rand(DIMENSIONS).times.map { Random.new(seed).rand(-1.0..1.0) }
    end
  end
end
```

**Step 4: Run tests**

Run: `bin/rails test test/services/search/embeddings_service_test.rb`
Expected: PASS

**Step 5: Commit**

```bash
git add app/services/search/embeddings_service.rb test/services/search/embeddings_service_test.rb
git commit -m "feat(embeddings): add EmbeddingsService for processing and search"
```

---

## Phase 4: Strategy 3 - Graph

### Task 4.1: Create Graph Nodes Table

**Files:**
- Create: `db/migrate/XXXXXX_create_graph_nodes.rb`
- Create: `app/models/graph_node.rb`
- Create: `test/models/graph_node_test.rb`

**Step 1: Write failing test**

```ruby
# test/models/graph_node_test.rb
# frozen_string_literal: true

require "test_helper"

class GraphNodeTest < ActiveSupport::TestCase
  test "validates presence of node_type" do
    node = GraphNode.new(name: "Test")
    assert_not node.valid?
  end

  test "normalizes name on save" do
    node = GraphNode.create!(node_type: "person", name: "Петров")
    assert_equal "петров", node.name_normalized
  end

  test "unique constraint on type and normalized name" do
    GraphNode.create!(node_type: "person", name: "Петров")
    duplicate = GraphNode.new(node_type: "person", name: "петров")
    assert_not duplicate.valid?
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/models/graph_node_test.rb`
Expected: FAIL

**Step 3: Generate and write migration**

```ruby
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
```

**Step 4: Run migration**

Run: `bin/rails db:migrate`

**Step 5: Create model**

```ruby
# app/models/graph_node.rb
# frozen_string_literal: true

class GraphNode < ApplicationRecord
  has_many :graph_entry_edges, dependent: :destroy
  has_many :entries, through: :graph_entry_edges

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
```

**Step 6: Run tests**

Run: `bin/rails test test/models/graph_node_test.rb`
Expected: PASS

**Step 7: Commit**

```bash
git add db/migrate/*_create_graph_nodes.rb db/schema.rb app/models/graph_node.rb test/models/graph_node_test.rb
git commit -m "feat(graph): add GraphNode model"
```

---

### Task 4.2: Create Graph Entry Edges Table

**Files:**
- Create: `db/migrate/XXXXXX_create_graph_entry_edges.rb`
- Create: `app/models/graph_entry_edge.rb`
- Create: `test/models/graph_entry_edge_test.rb`

**Step 1: Write failing test**

```ruby
# test/models/graph_entry_edge_test.rb
# frozen_string_literal: true

require "test_helper"

class GraphEntryEdgeTest < ActiveSupport::TestCase
  setup do
    @entry = Entry.create!(content: "Test")
    @node = GraphNode.create!(node_type: "person", name: "Петров")
  end

  test "validates presence of relation" do
    edge = GraphEntryEdge.new(entry: @entry, graph_node: @node)
    assert_not edge.valid?
  end

  test "allows multiple edges between same entry and node" do
    GraphEntryEdge.create!(entry: @entry, graph_node: @node, relation: "mentions", event_date: "2026-01-15")
    edge2 = GraphEntryEdge.new(entry: @entry, graph_node: @node, relation: "mentions", event_date: "2026-01-16")
    assert edge2.valid?
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/models/graph_entry_edge_test.rb`
Expected: FAIL

**Step 3: Generate and write migration**

```ruby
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

    add_index :graph_entry_edges, :entry_id
    add_index :graph_entry_edges, :graph_node_id
    add_index :graph_entry_edges, :event_date
  end
end
```

**Step 4: Run migration**

Run: `bin/rails db:migrate`

**Step 5: Create model**

```ruby
# app/models/graph_entry_edge.rb
# frozen_string_literal: true

class GraphEntryEdge < ApplicationRecord
  belongs_to :entry
  belongs_to :graph_node

  validates :relation, presence: true

  scope :mentions, -> { where(relation: "mentions") }
  scope :about, -> { where(relation: "about") }
  scope :with_date, -> { where.not(event_date: nil) }
end
```

**Step 6: Add associations**

Add to `app/models/entry.rb`:

```ruby
has_many :graph_entry_edges, dependent: :destroy
has_many :graph_nodes, through: :graph_entry_edges
```

**Step 7: Run tests**

Run: `bin/rails test test/models/graph_entry_edge_test.rb`
Expected: PASS

**Step 8: Commit**

```bash
git add db/migrate/*_create_graph_entry_edges.rb db/schema.rb app/models/graph_entry_edge.rb app/models/entry.rb test/models/graph_entry_edge_test.rb
git commit -m "feat(graph): add GraphEntryEdge model"
```

---

### Task 4.3: Create Graph Node Edges Table

**Files:**
- Create: `db/migrate/XXXXXX_create_graph_node_edges.rb`
- Create: `app/models/graph_node_edge.rb`

**Step 1: Generate and write migration**

```ruby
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
```

**Step 2: Run migration**

Run: `bin/rails db:migrate`

**Step 3: Create model**

```ruby
# app/models/graph_node_edge.rb
# frozen_string_literal: true

class GraphNodeEdge < ApplicationRecord
  belongs_to :from_node, class_name: "GraphNode"
  belongs_to :to_node, class_name: "GraphNode"

  validates :relation, presence: true
  validates :from_node_id, uniqueness: { scope: [:to_node_id, :relation] }
end
```

**Step 4: Add associations to GraphNode**

Add to `app/models/graph_node.rb`:

```ruby
has_many :outgoing_edges, class_name: "GraphNodeEdge", foreign_key: :from_node_id, dependent: :destroy
has_many :incoming_edges, class_name: "GraphNodeEdge", foreign_key: :to_node_id, dependent: :destroy
```

**Step 5: Commit**

```bash
git add db/migrate/*_create_graph_node_edges.rb db/schema.rb app/models/graph_node_edge.rb app/models/graph_node.rb
git commit -m "feat(graph): add GraphNodeEdge model"
```

---

### Task 4.4: Create Graph Service

**Files:**
- Create: `app/services/search/graph_service.rb`
- Create: `test/services/search/graph_service_test.rb`

**Step 1: Write failing test**

```ruby
# test/services/search/graph_service_test.rb
# frozen_string_literal: true

require "test_helper"

class Search::GraphServiceTest < ActiveSupport::TestCase
  test "process creates nodes and edges" do
    entry = Entry.create!(content: "Обедал с Петром в офисе")

    service = Search::GraphService.new
    service.process(entry, created_at: Date.new(2026, 1, 17))

    assert GraphNode.exists?(node_type: "person", name_normalized: "петр")
    assert entry.graph_entry_edges.exists?
  end

  test "search finds entries by person" do
    entry = Entry.create!(content: "Встреча с Ивановым")
    service = Search::GraphService.new
    service.process(entry, created_at: Date.current)

    results = service.search(query: "Иванов", limit: 5)

    assert_includes results[:entry_ids], entry.id
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/services/search/graph_service_test.rb`
Expected: FAIL

**Step 3: Create service**

```ruby
# app/services/search/graph_service.rb
# frozen_string_literal: true

module Search
  class GraphService
    def process(entry, created_at: nil)
      extracted = extract_graph_data(entry.content)
      event_date = parse_relative_date(extracted[:date_mentions], created_at || entry.created_at)

      extracted[:entities].each do |entity|
        node = find_or_create_node(entity[:type], entity[:name])
        create_edge(entry, node, entity[:relation], event_date, entity[:original])
      end
    end

    def search(query:, date_from: nil, date_to: nil, limit: 10)
      # Extract potential node names from query
      terms = query.downcase.split(/\s+/)

      scope = GraphNode.where("name_normalized IN (?)", terms)
      node_ids = scope.pluck(:id)

      return { entry_ids: [], paths: [] } if node_ids.empty?

      edge_scope = GraphEntryEdge.where(graph_node_id: node_ids).joins(:entry)
      edge_scope = edge_scope.where("entries.created_at >= ?", date_from) if date_from
      edge_scope = edge_scope.where("entries.created_at <= ?", date_to) if date_to
      edge_scope = edge_scope.or(GraphEntryEdge.where(event_date: date_from..date_to)) if date_from && date_to

      entry_ids = edge_scope.distinct.pluck(:entry_id).first(limit)

      {
        entry_ids: entry_ids,
        paths: ["node→entry"]
      }
    end

    private

    def extract_graph_data(content)
      # TODO: Replace with actual LLM call
      entities = []

      # Simple name extraction
      content.scan(/[А-Я][а-я]+(?:ом|ым|ой|ем|ём|ым)?/).each do |match|
        name = match.gsub(/(?:ом|ым|ой|ем|ём)$/, "")
        entities << { type: "person", name: name, relation: "mentions", original: match }
      end

      { entities: entities, date_mentions: extract_date_mentions(content) }
    end

    def extract_date_mentions(content)
      case content.downcase
      when /вчера/ then "вчера"
      when /позавчера/ then "позавчера"
      when /сегодня/ then "сегодня"
      else nil
      end
    end

    def parse_relative_date(mention, reference_date)
      return nil unless mention

      reference = reference_date.to_date
      case mention
      when "вчера" then reference - 1.day
      when "позавчера" then reference - 2.days
      when "сегодня" then reference
      else nil
      end
    end

    def find_or_create_node(type, name)
      GraphNode.find_or_create_by!(node_type: type, name_normalized: name.downcase) do |node|
        node.name = name
      end
    rescue ActiveRecord::RecordNotUnique
      GraphNode.find_by!(node_type: type, name_normalized: name.downcase)
    end

    def create_edge(entry, node, relation, event_date, original_text)
      GraphEntryEdge.create!(
        entry: entry,
        graph_node: node,
        relation: relation,
        event_date: event_date,
        original_text: original_text
      )

      node.increment!(:mention_count)
    end
  end
end
```

**Step 4: Run tests**

Run: `bin/rails test test/services/search/graph_service_test.rb`
Expected: PASS

**Step 5: Commit**

```bash
git add app/services/search/graph_service.rb test/services/search/graph_service_test.rb
git commit -m "feat(graph): add GraphService for processing and search"
```

---

## Phase 5: Search Orchestrator

### Task 5.1: Create Search Orchestrator

**Files:**
- Create: `app/services/search/orchestrator.rb`
- Create: `test/services/search/orchestrator_test.rb`

**Step 1: Write failing test**

```ruby
# test/services/search/orchestrator_test.rb
# frozen_string_literal: true

require "test_helper"

class Search::OrchestratorTest < ActiveSupport::TestCase
  test "search runs all strategies and merges results" do
    entry = Entry.create!(content: "Обедал с Петром")

    # Process with all strategies
    Search::EnrichedService.new.process(entry)
    Search::EmbeddingsService.new.process(entry)
    Search::GraphService.new.process(entry, created_at: Date.current)

    orchestrator = Search::Orchestrator.new
    results = orchestrator.search(
      query: "Петр",
      strategies: ["enriched", "embeddings", "graph"]
    )

    assert results[:sources].any?
    assert results[:debug][:strategy_results].key?("enriched")
    assert results[:debug][:strategy_results].key?("embeddings")
    assert results[:debug][:strategy_results].key?("graph")
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/services/search/orchestrator_test.rb`
Expected: FAIL

**Step 3: Create orchestrator**

```ruby
# app/services/search/orchestrator.rb
# frozen_string_literal: true

module Search
  class Orchestrator
    STRATEGIES = {
      "enriched" => EnrichedService,
      "embeddings" => EmbeddingsService,
      "graph" => GraphService
    }.freeze

    def search(query:, strategies: STRATEGIES.keys, date_from: nil, date_to: nil, limit: 10, include_debug: true)
      start_time = Time.current
      strategy_results = {}
      all_entry_ids = []

      strategies.each do |strategy_name|
        service = STRATEGIES[strategy_name]&.new
        next unless service

        strategy_start = Time.current
        result = service.search(query: query, date_from: date_from, date_to: date_to, limit: limit)
        strategy_time = ((Time.current - strategy_start) * 1000).round

        strategy_results[strategy_name] = result.merge(time_ms: strategy_time)
        all_entry_ids.concat(result[:entry_ids])
      end

      merged_ids = merge_results(all_entry_ids, limit)
      entries = Entry.where(id: merged_ids).index_by(&:id)
      sources = merged_ids.map { |id| format_source(entries[id]) }.compact

      total_time = ((Time.current - start_time) * 1000).round

      response = {
        answer: generate_answer(query, sources),
        sources: sources
      }

      if include_debug
        response[:debug] = {
          parsed_query: parse_query(query),
          strategy_results: strategy_results,
          merged_ranking: merged_ids,
          total_time_ms: total_time
        }
      end

      response
    end

    private

    def merge_results(entry_ids, limit)
      # Score by frequency across strategies
      scores = entry_ids.tally
      scores.sort_by { |_, count| -count }.first(limit).map(&:first)
    end

    def format_source(entry)
      return nil unless entry

      {
        entry_id: entry.id,
        content: entry.content,
        created_at: entry.created_at,
        relevance_score: 1.0
      }
    end

    def parse_query(query)
      # TODO: LLM query parsing
      { original: query }
    end

    def generate_answer(query, sources)
      # TODO: LLM answer generation
      return "Ничего не найдено." if sources.empty?

      "Найдено #{sources.size} записей."
    end
  end
end
```

**Step 4: Run tests**

Run: `bin/rails test test/services/search/orchestrator_test.rb`
Expected: PASS

**Step 5: Commit**

```bash
git add app/services/search/orchestrator.rb test/services/search/orchestrator_test.rb
git commit -m "feat(search): add Orchestrator to run strategies in parallel"
```

---

## Phase 6: API Endpoint

### Task 6.1: Create Search Controller

**Files:**
- Create: `app/controllers/api/search_controller.rb`
- Create: `test/controllers/api/search_controller_test.rb`
- Modify: `config/routes.rb`

**Step 1: Write failing test**

```ruby
# test/controllers/api/search_controller_test.rb
# frozen_string_literal: true

require "test_helper"

class Api::SearchControllerTest < ActionDispatch::IntegrationTest
  test "POST /api/search returns results" do
    entry = Entry.create!(content: "Тестовая запись")
    Search::EnrichedService.new.process(entry)
    Search::EmbeddingsService.new.process(entry)
    Search::GraphService.new.process(entry, created_at: Date.current)

    post api_search_path, params: {
      query: "тест",
      strategies: ["enriched", "embeddings", "graph"]
    }, as: :json

    assert_response :success
    json = JSON.parse(response.body)
    assert json.key?("answer")
    assert json.key?("sources")
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/controllers/api/search_controller_test.rb`
Expected: FAIL

**Step 3: Add route**

Add to `config/routes.rb`:

```ruby
namespace :api do
  post "search", to: "search#create"
end
```

**Step 4: Create controller**

```ruby
# app/controllers/api/search_controller.rb
# frozen_string_literal: true

module Api
  class SearchController < ApplicationController
    skip_before_action :verify_authenticity_token

    def create
      result = Search::Orchestrator.new.search(
        query: params[:query],
        strategies: params[:strategies] || %w[enriched embeddings graph],
        date_from: params[:date_from],
        date_to: params[:date_to],
        limit: params[:limit] || 10,
        include_debug: params[:include_debug] != false
      )

      render json: result
    end
  end
end
```

**Step 5: Run tests**

Run: `bin/rails test test/controllers/api/search_controller_test.rb`
Expected: PASS

**Step 6: Commit**

```bash
git add app/controllers/api/search_controller.rb test/controllers/api/search_controller_test.rb config/routes.rb
git commit -m "feat(api): add POST /api/search endpoint"
```

---

## Phase 7: Entry Processing Integration

### Task 7.1: Create Entry Processor Job

**Files:**
- Create: `app/jobs/process_entry_job.rb`
- Create: `test/jobs/process_entry_job_test.rb`

**Step 1: Write failing test**

```ruby
# test/jobs/process_entry_job_test.rb
# frozen_string_literal: true

require "test_helper"

class ProcessEntryJobTest < ActiveJob::TestCase
  test "processes entry with all strategies" do
    entry = Entry.create!(content: "Обедал с Петром")

    ProcessEntryJob.perform_now(entry.id)

    entry.reload
    assert entry.entry_enrichment.present?
    assert entry.entry_embedding.present?
    assert entry.graph_entry_edges.any?
  end
end
```

**Step 2: Run test to verify it fails**

Run: `bin/rails test test/jobs/process_entry_job_test.rb`
Expected: FAIL

**Step 3: Create job**

```ruby
# app/jobs/process_entry_job.rb
# frozen_string_literal: true

class ProcessEntryJob < ApplicationJob
  queue_as :default

  def perform(entry_id)
    entry = Entry.find(entry_id)

    Search::EnrichedService.new.process(entry)
    Search::EmbeddingsService.new.process(entry)
    Search::GraphService.new.process(entry, created_at: entry.created_at)
  end
end
```

**Step 4: Run tests**

Run: `bin/rails test test/jobs/process_entry_job_test.rb`
Expected: PASS

**Step 5: Add callback to Entry model**

Add to `app/models/entry.rb`:

```ruby
after_create_commit :schedule_processing

private

def schedule_processing
  ProcessEntryJob.perform_later(id)
end
```

**Step 6: Commit**

```bash
git add app/jobs/process_entry_job.rb test/jobs/process_entry_job_test.rb app/models/entry.rb
git commit -m "feat: add ProcessEntryJob for automatic entry processing"
```

---

## Summary

| Phase | Tasks | Description |
|-------|-------|-------------|
| 1 | 1.1-1.4 | Infrastructure: Docker, PostgreSQL, pgvector |
| 2 | 2.1-2.4 | Strategy 1: Enriched (entities, canonical terms) |
| 3 | 3.1-3.3 | Strategy 2: Embeddings (pgvector search) |
| 4 | 4.1-4.4 | Strategy 3: Graph (nodes, edges) |
| 5 | 5.1 | Search Orchestrator |
| 6 | 6.1 | API Endpoint |
| 7 | 7.1 | Entry Processing Job |

**Total:** 16 tasks across 7 phases
