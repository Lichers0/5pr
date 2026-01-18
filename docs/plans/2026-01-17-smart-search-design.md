# Smart Search System Design

## Overview

Multi-strategy search system for voice notes with LLM analysis. Allows comparing three different search approaches on real data.

## Strategies

| # | Strategy | Description |
|---|----------|-------------|
| 1 | **Enriched** | LLM enriches entries with topics, entities, actions, canonical forms |
| 2 | **Embeddings** | Vector search using OpenAI text-embedding-3-small |
| 3 | **Graph** | Knowledge Graph with nodes (person, topic, project, place) and edges |

## Infrastructure

- **Database:** PostgreSQL 16 + pgvector (Docker)
- **Embedding model:** text-embedding-3-small (1536 dimensions)
- **LLM:** For enrichment, query parsing, answer generation

### Docker Compose

```yaml
services:
  postgres:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_DB: voice_notes
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## Database Schema

### Base Table (migrate from SQLite)

```sql
CREATE TABLE entries (
  id SERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  title TEXT,
  sentiment TEXT DEFAULT 'neutral',
  structured_text JSONB DEFAULT '[]',
  tags JSONB DEFAULT '[]',
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL
);
```

### Strategy 1: Enriched

```sql
CREATE TABLE entry_entities (
  id SERIAL PRIMARY KEY,
  entry_id INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL,            -- 'topic', 'person', 'action'
  canonical TEXT NOT NULL,
  original TEXT,
  confidence REAL DEFAULT 1.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_entities_entry ON entry_entities(entry_id);
CREATE INDEX idx_entities_type_canonical ON entry_entities(entity_type, canonical);

CREATE TABLE entry_enrichments (
  id SERIAL PRIMARY KEY,
  entry_id INTEGER UNIQUE NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
  missing_info JSONB DEFAULT '[]',
  possible_questions JSONB DEFAULT '[]',
  context_summary TEXT,
  processed_at TIMESTAMP,
  llm_model TEXT
);

CREATE TABLE canonical_dictionary (
  id SERIAL PRIMARY KEY,
  canonical TEXT NOT NULL,
  term TEXT NOT NULL,
  UNIQUE(canonical, term)
);

CREATE INDEX idx_dictionary_term ON canonical_dictionary(term);
```

### Strategy 2: Embeddings

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE entry_embeddings (
  id SERIAL PRIMARY KEY,
  entry_id INTEGER UNIQUE NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
  embedding vector(1536) NOT NULL,
  embedding_model TEXT NOT NULL DEFAULT 'text-embedding-3-small',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_embeddings_entry ON entry_embeddings(entry_id);
CREATE INDEX idx_embeddings_vector ON entry_embeddings
  USING hnsw (embedding vector_cosine_ops);
```

### Strategy 3: Graph

```sql
CREATE TABLE graph_nodes (
  id SERIAL PRIMARY KEY,
  node_type TEXT NOT NULL,              -- 'person', 'project', 'topic', 'place'
  name TEXT NOT NULL,
  name_normalized TEXT NOT NULL,
  properties JSONB DEFAULT '{}',
  mention_count INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(node_type, name_normalized)
);

CREATE INDEX idx_nodes_type ON graph_nodes(node_type);
CREATE INDEX idx_nodes_name_normalized ON graph_nodes(name_normalized);

CREATE TABLE graph_entry_edges (
  id SERIAL PRIMARY KEY,
  entry_id INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
  node_id INTEGER NOT NULL REFERENCES graph_nodes(id) ON DELETE CASCADE,
  relation TEXT NOT NULL,               -- 'mentions', 'about', 'located_at', 'met_with'
  event_date DATE,                      -- when event occurred
  event_date_end DATE,                  -- for date ranges
  original_text TEXT,
  confidence REAL DEFAULT 1.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_entry_edges_entry ON graph_entry_edges(entry_id);
CREATE INDEX idx_entry_edges_node ON graph_entry_edges(node_id);
CREATE INDEX idx_entry_edges_event_date ON graph_entry_edges(event_date);

CREATE TABLE graph_node_edges (
  id SERIAL PRIMARY KEY,
  from_node_id INTEGER NOT NULL REFERENCES graph_nodes(id) ON DELETE CASCADE,
  to_node_id INTEGER NOT NULL REFERENCES graph_nodes(id) ON DELETE CASCADE,
  relation TEXT NOT NULL,               -- 'works_on', 'part_of', 'related_to'
  weight REAL DEFAULT 1.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(from_node_id, to_node_id, relation)
);

CREATE INDEX idx_node_edges_from ON graph_node_edges(from_node_id);
CREATE INDEX idx_node_edges_to ON graph_node_edges(to_node_id);
```

## Architecture

### Entry Processing (on create)

```
New Entry
    │
    ├──────────────────┼──────────────────┐
    ▼                  ▼                  ▼
┌────────────┐  ┌────────────┐  ┌────────────┐
│  Enriched  │  │ Embeddings │  │   Graph    │
│  Service   │  │  Service   │  │  Service   │
└────────────┘  └────────────┘  └────────────┘
    ~2s            ~300ms           ~3s
```

### Search Flow

```
User Query
    │
    ▼
┌─────────────────────┐
│    Query Parser     │
│       (LLM)         │
└─────────────────────┘
    │
    ▼
parsed_query: {seek, topics, date_range}
    │
    ├──────────────────┼──────────────────┐
    ▼                  ▼                  ▼
┌────────────┐  ┌────────────┐  ┌────────────┐
│  Enriched  │  │ Embeddings │  │   Graph    │
│   Search   │  │   Search   │  │   Search   │
└────────────┘  └────────────┘  └────────────┘
    │                  │                  │
    └──────────────────┼──────────────────┘
                       ▼
              ┌─────────────────┐
              │  Result Merger  │
              └─────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ Answer Generator│
              │      (LLM)      │
              └─────────────────┘
                       │
                       ▼
                 Final Answer
```

## API

### Search Endpoint

```
POST /api/search
```

**Request:**

```json
{
  "query": "С кем я обсуждал финансы в январе?",
  "strategies": ["enriched", "embeddings", "graph"],
  "date_from": "2026-01-01",
  "date_to": "2026-01-31",
  "limit": 10,
  "include_debug": true
}
```

**Response:**

```json
{
  "answer": "В январе вы обсуждали финансы с Петровым (16 января) и Ивановым (10 января).",

  "sources": [
    {
      "entry_id": 1,
      "content": "Обсудил с Петровым бюджет проекта Альфа",
      "created_at": "2026-01-16T14:30:00",
      "relevance_score": 0.95
    }
  ],

  "debug": {
    "parsed_query": {
      "seek": "person",
      "topics": ["финансы", "бюджет"],
      "date_range": ["2026-01-01", "2026-01-31"]
    },
    "strategy_results": {
      "enriched": {"entry_ids": [1, 7, 3], "time_ms": 45},
      "embeddings": {"entry_ids": [1, 7, 2], "time_ms": 38},
      "graph": {"entry_ids": [1, 7, 9], "time_ms": 52}
    },
    "total_time_ms": 1250
  }
}
```

## Canonical Normalization

For Enriched strategy, normalize synonyms to canonical forms:

```yaml
# config/canonical_terms.yml
питание:
  - обед
  - ужин
  - завтрак
  - кушать
  - еда
  - ланч

встреча:
  - встретился
  - увиделся
  - пересеклись
  - созвон

работа:
  - проект
  - задача
  - рабочий
  - офис
  - дедлайн
```

## Characteristics

| Strategy | Tables | Write Time | Search Time | Cost |
|----------|--------|------------|-------------|------|
| Enriched | 3 | ~2s (LLM) | ~10ms | ~$0.002/entry |
| Embeddings | 1 | ~300ms | ~10ms | ~$0.0001/entry |
| Graph | 3 | ~3s (LLM) | ~20ms | ~$0.003/entry |

## Date Handling

Relative dates ("вчера", "на прошлой неделе") converted to absolute dates at write time.
Stored on `graph_entry_edges.event_date` for Graph strategy.

Example: Entry "Обедал с Петром вчера и позавчера" creates two edges:
- (entry_id=1, node_id=1, relation='met_with', event_date='2026-01-16')
- (entry_id=1, node_id=1, relation='met_with', event_date='2026-01-15')
