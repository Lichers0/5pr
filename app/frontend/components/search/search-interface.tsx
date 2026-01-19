import { useState, useEffect } from "react"
import { SearchInput } from "./search-input"
import { SearchSuggestions } from "./search-suggestions"
import { SearchResults } from "./search-results"
import { Eraser, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

const STORAGE_KEY = "search_state"

export interface SearchSource {
  entry_id: number
  content: string
  created_at: string
  relevance_score: number
}

export interface SearchResult {
  answer: string
  sources: { id: string; title: string; snippet: string; content: string; created_at: string }[]
  debug?: {
    parsed_query: { original: string }
    strategy_results: Record<string, { entry_ids: number[]; time_ms: number }>
    merged_ranking: number[]
    total_time_ms: number
  }
}

interface ApiResponse {
  answer: string
  sources: SearchSource[]
  debug?: SearchResult["debug"]
}

export function SearchInterface() {
  const [isSearching, setIsSearching] = useState(false)
  const [result, setResult] = useState<SearchResult | null>(null)
  const [currentQuery, setCurrentQuery] = useState<string | null>(null)
  const [history, setHistory] = useState<{ query: string; result: SearchResult }[]>([])
  const [debugCopied, setDebugCopied] = useState(false)

  const copyDebugToClipboard = () => {
    if (!result?.debug) return
    const text = JSON.stringify(result.debug, null, 2)
    navigator.clipboard.writeText(text).then(() => {
      setDebugCopied(true)
      setTimeout(() => setDebugCopied(false), 2000)
    })
  }

  // Restore state from sessionStorage on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (saved) {
        const { result: savedResult, currentQuery: savedQuery, history: savedHistory } = JSON.parse(saved)
        if (savedResult) setResult(savedResult)
        if (savedQuery) setCurrentQuery(savedQuery)
        if (savedHistory) setHistory(savedHistory)
      }
    } catch {
      // Ignore parse errors
    }
  }, [])

  // Save state to sessionStorage when it changes
  useEffect(() => {
    if (result || history.length > 0) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ result, currentQuery, history }))
    }
  }, [result, currentQuery, history])

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return

    setIsSearching(true)

    // Get user's timezone from browser
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: searchQuery,
          strategies: ["enriched", "embeddings", "graph"],
          include_debug: true,
          timezone,
        }),
      })

      if (!response.ok) {
        throw new Error("Search failed")
      }

      const data: ApiResponse = await response.json()

      // Transform API response to UI format
      const searchResult: SearchResult = {
        answer: data.answer,
        sources: data.sources.map((source) => ({
          id: String(source.entry_id),
          title: formatDate(source.created_at),
          snippet: source.content.slice(0, 150) + (source.content.length > 150 ? "..." : ""),
          content: source.content,
          created_at: source.created_at,
        })),
        debug: data.debug,
      }

      // Move current query to history before setting new result
      if (currentQuery && result) {
        setHistory((prev) =>
          [
            ...prev.filter((h) => h.query !== currentQuery), // avoid duplicates
            { query: currentQuery, result },
          ]
            .filter((h) => h.query !== searchQuery) // remove new query if it was in history
            .slice(-3)
        )
      }

      setResult(searchResult)
      setCurrentQuery(searchQuery)
    } catch (error) {
      console.error("Search error:", error)
      setResult({
        answer: "Произошла ошибка при поиске. Попробуйте ещё раз.",
        sources: [],
      })
    } finally {
      setIsSearching(false)
    }
  }

  const handleClear = () => {
    setResult(null)
    setCurrentQuery(null)
    setHistory([])
    sessionStorage.removeItem(STORAGE_KEY)
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleSearch(suggestion)
  }

  const handleHistoryClick = (item: { query: string; result: SearchResult }) => {
    // Swap: current goes to history, clicked becomes current
    if (currentQuery && result) {
      setHistory((prev) =>
        [
          ...prev.filter((h) => h.query !== item.query), // remove clicked from history
          { query: currentQuery, result }, // add current to history
        ].slice(-3)
      )
    }
    setResult(item.result)
    setCurrentQuery(item.query)
  }

  const showZeroState = !result && !isSearching && history.length === 0

  return (
    <div className="min-h-dvh flex flex-col max-w-[800px] mx-auto">
      {/* Header */}
      <header className="px-6 py-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Поиск</h1>
          <p className="text-sm text-muted-foreground mt-1">О чем спросим память?</p>
        </div>
        {history.length > 0 && (
          <Button variant="ghost" size="icon" onClick={handleClear} aria-label="Очистить историю">
            <Eraser className="w-5 h-5" />
          </Button>
        )}
      </header>

      {/* Content */}
      <div className="flex-1 px-6 pb-48">
        {showZeroState && <SearchSuggestions onSuggestionClick={handleSuggestionClick} />}

        {(result || isSearching || history.length > 0) && (
          <SearchResults
            result={result}
            currentQuery={currentQuery}
            isSearching={isSearching}
            history={history}
            onHistoryClick={handleHistoryClick}
          />
        )}

        {/* Debug info (development only) */}
        {result?.debug && (
          <details className="mt-8 text-xs text-muted-foreground">
            <summary className="cursor-pointer hover:text-foreground">Debug info</summary>
            <div className="mt-2 p-3 bg-muted rounded-lg">
              <button
                onClick={copyDebugToClipboard}
                className="flex items-center gap-1.5 px-2 py-1 mb-2 text-xs bg-background hover:bg-background/80 rounded transition-colors"
              >
                {debugCopied ? (
                  <>
                    <Check className="w-3 h-3 text-green-600" />
                    <span>Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Копировать JSON</span>
                  </>
                )}
              </button>
              <pre className="overflow-auto">
                {JSON.stringify(result.debug, null, 2)}
              </pre>
            </div>
          </details>
        )}
      </div>

      {/* Fixed input at bottom */}
      <div className="fixed bottom-24 md:bottom-0 left-0 right-0 md:left-20 bg-background/80 backdrop-blur-xl border-t border-border/50">
        <div className="max-w-[800px] mx-auto px-6 py-4">
          <SearchInput onSearch={handleSearch} isSearching={isSearching} />
        </div>
      </div>
    </div>
  )
}

function formatDate(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return "Сегодня"
  if (diffDays === 1) return "Вчера"
  if (diffDays < 7) return `${diffDays} дн. назад`

  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: diffDays > 365 ? "numeric" : undefined,
  })
}
