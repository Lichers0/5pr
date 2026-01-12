import type { Entry } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

interface EntrySynthesisProps {
  entry: Entry
}

export function EntrySynthesis({ entry }: EntrySynthesisProps) {
  const moodLabels = {
    positive: "Позитивное",
    neutral: "Нейтральное",
    negative: "Тревожное",
  }

  const moodColors = {
    positive: "bg-mood-positive text-emerald-600 dark:text-red-400",
    neutral: "bg-mood-neutral text-white",
    negative: "bg-mood-negative text-white",
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-foreground text-balance">{entry.title}</h1>

      <div className="p-4 rounded-xl bg-secondary/50">
        <p className="text-sm leading-relaxed text-foreground/90">{entry.summary}</p>

        <div className="flex items-center gap-2 mt-4">
          <span className={cn("text-xs px-2 py-1 rounded-full font-medium", moodColors[entry.mood])}>
            {moodLabels[entry.mood]}
          </span>
          {entry.tags.map((tag) => (
            <span key={tag} className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
