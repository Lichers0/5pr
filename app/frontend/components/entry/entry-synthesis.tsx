import type { Entry } from "@/types/entry"
import { cn } from "@/lib/utils"

interface EntrySynthesisProps {
  entry: Entry
}

export function EntrySynthesis({ entry }: EntrySynthesisProps) {
  const sentimentLabels = {
    positive: "Позитивное",
    neutral: "Нейтральное",
    negative: "Тревожное",
  }

  const sentimentColors = {
    positive: "bg-mood-positive text-emerald-600 dark:text-red-400",
    neutral: "bg-mood-neutral text-white",
    negative: "bg-mood-negative text-white",
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-foreground text-balance">
        {entry.title || "Без заголовка"}
      </h1>

      <div className="flex items-center gap-2 flex-wrap">
        <span className={cn("text-xs px-2 py-1 rounded-full font-medium", sentimentColors[entry.sentiment])}>
          {sentimentLabels[entry.sentiment]}
        </span>
        {entry.tags.map((tag) => (
          <span key={tag} className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}
