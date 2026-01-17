import { useState } from "react"
import type { Entry } from "@/types/entry"
import { cn } from "@/lib/utils"

interface EntryContentProps {
  entry: Entry
}

type ViewMode = "clean" | "structure"

export function EntryContent({ entry }: EntryContentProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("clean")

  const hasStructuredText = entry.structured_text && entry.structured_text.length > 0

  const tabs: { id: ViewMode; label: string }[] = [
    { id: "clean", label: "Текст" },
    { id: "structure", label: "Структура" },
  ]

  return (
    <div className="space-y-4">
      {/* Tab switcher - always show */}
      <div className="flex gap-1 p-1 rounded-xl bg-muted">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setViewMode(tab.id)}
            className={cn(
              "flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors",
              viewMode === tab.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="min-h-[200px]">
        {viewMode === "clean" && (
          <div className="prose prose-sm max-w-none">
            {entry.content.split("\n\n").map((paragraph, i) => (
              <p key={i} className="text-foreground/90 leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {viewMode === "structure" && (
          hasStructuredText ? (
            <ul className="space-y-3">
              {entry.structured_text.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span className="text-foreground/90">{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-muted-foreground">
              <p>Структура ещё не сформирована</p>
            </div>
          )
        )}
      </div>
    </div>
  )
}
