import { Link } from "@inertiajs/react"
import type { Entry, Sentiment } from "@/types"
import { formatEntryTime } from "@/lib/date-utils"
import { cn } from "@/lib/utils"

interface EntryCardProps {
  entry: Entry
  isProcessing?: boolean
}

const SENTIMENT_COLORS: Record<Sentiment, string> = {
  positive: "bg-mood-positive",
  neutral: "bg-mood-neutral",
  negative: "bg-mood-negative",
}

export function EntryCard({ entry, isProcessing }: EntryCardProps) {
  if (isProcessing) {
    return (
      <div className="p-5 rounded-2xl bg-card animate-pulse">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
          <span className="text-sm text-muted-foreground">Кристаллизация мыслей...</span>
        </div>
        <div className="space-y-2">
          <div className="h-5 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-full" />
          <div className="h-4 bg-muted rounded w-2/3" />
        </div>
      </div>
    )
  }

  const createdAt = new Date(entry.created_at)

  return (
    <Link href={`/entries/${entry.id}`} className="block group">
      <article className="p-5 rounded-2xl bg-card hover:bg-accent/50 transition-colors">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
            {entry.title || "Без названия"}
          </h3>
          <span className="text-[10px] text-muted-foreground/50 shrink-0">#{entry.id}</span>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">
          {entry.preview}
        </p>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{formatEntryTime(createdAt)}</span>

          {entry.tags.length > 0 && (
            <div className="flex items-center gap-2">
              {entry.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div
            className={cn("w-2 h-2 rounded-full ml-auto", SENTIMENT_COLORS[entry.sentiment])}
            aria-label={`Настроение: ${entry.sentiment}`}
          />
        </div>
      </article>
    </Link>
  )
}
