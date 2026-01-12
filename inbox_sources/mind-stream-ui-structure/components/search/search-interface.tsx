"use client"

import { useState } from "react"
import { SearchInput } from "./search-input"
import { SearchSuggestions } from "./search-suggestions"
import { SearchResults } from "./search-results"
import { Eraser } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface SearchResult {
  answer: string
  sources: { id: string; title: string; snippet: string }[]
}

export function SearchInterface() {
  const [query, setQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [result, setResult] = useState<SearchResult | null>(null)
  const [history, setHistory] = useState<{ query: string; result: SearchResult }[]>([])

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return

    setQuery(searchQuery)
    setIsSearching(true)

    // Simulate AI search
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const mockResult: SearchResult = {
      answer: `На основе ваших записей: ${searchQuery.toLowerCase().includes("тревожность") ? "Вы обсуждали тревожность в контексте работы с психологом. Ключевой инсайт — склонность к catastrophizing, когда вы предполагаете худший сценарий. Рекомендованная практика — переформулировать вопрос «что если всё пойдёт не так?» на «что если всё будет хорошо?»" : "Вы упоминали эту тему в нескольких записях. Главные мысли связаны с планированием и организацией процессов."}`,
      sources: [
        {
          id: "2",
          title: "Разговор с психологом",
          snippet: "Обсудили тревожность и как она проявляется...",
        },
        {
          id: "4",
          title: "Конфликт на работе",
          snippet: "Нужно научиться лучше коммуницировать риски...",
        },
      ],
    }

    setResult(mockResult)
    setHistory((prev) => [...prev, { query: searchQuery, result: mockResult }])
    setIsSearching(false)
  }

  const handleClear = () => {
    setQuery("")
    setResult(null)
    setHistory([])
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleSearch(suggestion)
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
      <div className="flex-1 px-6 pb-32">
        {showZeroState && <SearchSuggestions onSuggestionClick={handleSuggestionClick} />}

        {(result || isSearching || history.length > 0) && (
          <SearchResults result={result} isSearching={isSearching} history={history} />
        )}
      </div>

      {/* Fixed input at bottom - Added max-w constraint and centering */}
      <div className="fixed bottom-24 md:bottom-0 left-0 right-0 md:left-20 bg-background/80 backdrop-blur-xl border-t border-border/50">
        <div className="max-w-[800px] mx-auto px-6 py-4">
          <SearchInput onSearch={handleSearch} isSearching={isSearching} />
        </div>
      </div>
    </div>
  )
}
