import { Link } from "@inertiajs/react"
import type { SearchResult } from "./search-interface"
import { Button } from "@/components/ui/button"
import { Pin, Loader2 } from "lucide-react"

interface SearchResultsProps {
  result: SearchResult | null
  currentQuery: string | null
  isSearching: boolean
  history: { query: string; result: SearchResult }[]
  onHistoryClick?: (item: { query: string; result: SearchResult }) => void
}

export function SearchResults({ result, currentQuery, isSearching, history, onHistoryClick }: SearchResultsProps) {
  if (isSearching) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Ищу в ваших записях...</p>
      </div>
    )
  }

  if (!result) return null

  return (
    <div className="space-y-8">
      {/* Latest result */}
      <div className="space-y-4">
        {/* Question */}
        {currentQuery && (
          <p className="text-lg font-medium text-foreground">{currentQuery}</p>
        )}

        {/* AI Answer */}
        <div className="p-5 rounded-2xl bg-card">
          <p className="text-foreground leading-relaxed">{result.answer}</p>

          <Button variant="outline" size="sm" className="mt-4 bg-transparent">
            <Pin className="w-4 h-4 mr-2" />
            Сохранить инсайт
          </Button>
        </div>

        {/* Source cards */}
        {result.sources.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Источники</p>
            {result.sources.map((source) => (
              <Link
                key={source.id}
                href={`/entries/${source.id}`}
                className="block p-4 rounded-xl bg-secondary/50 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-foreground text-sm">{source.title}</h4>
                  <span className="text-[10px] text-muted-foreground/50">#{source.id}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{source.snippet}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* History - show up to 2 previous questions (current is 3rd) */}
      {history.length > 1 && (
        <div className="space-y-4 pt-4 border-t border-border/50">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Предыдущие вопросы</p>
          {history.slice(-3, -1).reverse().map((item, i) => (
            <button
              key={i}
              onClick={() => onHistoryClick?.(item)}
              className="w-full text-left p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <p className="text-sm font-medium text-foreground">{item.query}</p>
              <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{item.result.answer}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
