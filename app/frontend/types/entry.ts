export type Sentiment = "positive" | "neutral" | "negative"

export interface Entry {
  id: number
  title: string | null
  content: string
  preview: string
  tags: string[]
  sentiment: Sentiment
  structured_text: string[]
  created_at: string
}

export interface EntriesMeta {
  current_page: number
  total_pages: number
  total_count: number
  has_next_page: boolean
}

export interface EntriesResponse {
  entries: Entry[]
  meta: EntriesMeta
}

export interface DateRange {
  startDate: Date | null
  endDate: Date | null
}

export type PresetKey =
  | "today"
  | "yesterday"
  | "thisWeek"
  | "lastWeek"
  | "thisMonth"
  | "lastMonth"
  | "thisYear"
  | "earlier"

export interface EntryDebug {
  enrichment: {
    context_summary: string | null
    missing_info: string[]
    possible_questions: string[]
    processed_at: string | null
  } | null
  entities: {
    persons: Array<{ name: string; original?: string }>
    topics: Array<{ name: string; confidence: number }>
    actions: Array<{ action: string; original?: string }>
    places: Array<{ name: string; original?: string }>
    dates: Array<{ value: string; original?: string }>
  }
  graph_nodes: Array<{ type: string; name: string }>
  has_embedding: boolean
}
