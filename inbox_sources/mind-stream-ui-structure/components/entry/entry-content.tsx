"use client"

import { useState } from "react"
import type { Entry } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

interface EntryContentProps {
  entry: Entry
}

type ViewMode = "clean" | "structure" | "raw"

export function EntryContent({ entry }: EntryContentProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("clean")

  const tabs: { id: ViewMode; label: string }[] = [
    { id: "clean", label: "Чистовик" },
    { id: "structure", label: "Структура" },
    { id: "raw", label: "Исходник" },
  ]

  return (
    <div className="space-y-4">
      {/* Tab switcher */}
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
            {entry.fullText.split("\n\n").map((paragraph, i) => (
              <p key={i} className="text-foreground/90 leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {viewMode === "structure" && (
          <ul className="space-y-3">
            {entry.structuredText.map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <span className="text-foreground/90">{item}</span>
              </li>
            ))}
          </ul>
        )}

        {viewMode === "raw" && (
          <div className="p-4 rounded-xl bg-muted/50 font-mono text-sm text-muted-foreground leading-relaxed lowercase">
            {entry.rawText}
          </div>
        )}
      </div>
    </div>
  )
}
