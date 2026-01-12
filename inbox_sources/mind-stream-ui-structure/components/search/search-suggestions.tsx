"use client"

import { Sparkles } from "lucide-react"

interface SearchSuggestionsProps {
  onSuggestionClick: (suggestion: string) => void
}

export function SearchSuggestions({ onSuggestionClick }: SearchSuggestionsProps) {
  const suggestions = [
    "Что я думал о тревожности?",
    "Какие планы на путешествия?",
    "Что беспокоило на работе?",
    "Какие идеи для проектов?",
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Sparkles className="w-4 h-4" />
        <span className="text-sm">Попробуйте спросить</span>
      </div>

      <div className="space-y-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => onSuggestionClick(suggestion)}
            className="w-full text-left p-4 rounded-2xl bg-card hover:bg-accent/50 transition-colors"
          >
            <span className="text-foreground">{suggestion}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
