import { useMemo } from "react"
import type { PresetKey } from "@/types"
import {
  groupEntriesByPreset,
  groupEntriesByDate,
  PRESET_LABELS,
  PRESET_ORDER,
} from "@/lib/date-utils"
import { EntryCard } from "./entry-card"
import { StreamHeader } from "./stream-header"
import { LoadMoreTrigger } from "./load-more-trigger"
import { useEntries } from "@/hooks/use-entries"

export function EntryTimeline() {
  const {
    entries,
    meta,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
    setDateRange,
  } = useEntries()

  // Determine if custom period filter is active
  const hasCustomFilter = false // Will be controlled by CalendarPicker

  // Group entries
  const groupedEntries = useMemo(() => {
    if (hasCustomFilter) {
      return groupEntriesByDate(entries)
    }
    return groupEntriesByPreset(entries)
  }, [entries, hasCustomFilter])

  // Get ordered group keys
  const orderedGroups = useMemo(() => {
    if (hasCustomFilter) {
      // For custom filter, sort by date descending
      return Array.from(groupedEntries.keys()).sort((a, b) => {
        const dateA = new Date(groupedEntries.get(a)![0].created_at)
        const dateB = new Date(groupedEntries.get(b)![0].created_at)
        return dateB.getTime() - dateA.getTime()
      })
    }
    // For presets, use fixed order
    return PRESET_ORDER.filter((key) => groupedEntries.has(key))
  }, [groupedEntries, hasCustomFilter])

  const handleDateRangeChange = (startDate: Date | null, endDate: Date | null) => {
    setDateRange({ startDate, endDate })
  }

  if (isLoading) {
    return (
      <div className="px-4 pb-8 max-w-[800px] mx-auto">
        <StreamHeader onDateRangeSelect={handleDateRangeChange} />
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <EntryCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="px-4 pb-8 max-w-[800px] mx-auto">
        <StreamHeader onDateRangeSelect={handleDateRangeChange} />
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-primary hover:underline"
          >
            Попробовать снова
          </button>
        </div>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="px-4 pb-8 max-w-[800px] mx-auto">
        <StreamHeader onDateRangeSelect={handleDateRangeChange} />
        <div className="text-center py-12">
          <p className="text-muted-foreground">Записей пока нет</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 pb-8 space-y-8 max-w-[800px] mx-auto">
      <StreamHeader onDateRangeSelect={handleDateRangeChange} />
      {orderedGroups.map((groupKey) => {
        const groupEntries = groupedEntries.get(groupKey as PresetKey)
        if (!groupEntries?.length) return null

        const label = hasCustomFilter
          ? groupKey
          : PRESET_LABELS[groupKey as PresetKey]

        return (
          <section key={groupKey}>
            <h2 className="text-sm font-medium text-muted-foreground mb-4 px-2">
              {label}
            </h2>
            <div className="space-y-3">
              {groupEntries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} />
              ))}
            </div>
          </section>
        )
      })}
      <LoadMoreTrigger
        onTrigger={loadMore}
        isLoading={isLoadingMore}
        hasMore={meta?.has_next_page ?? false}
      />
    </div>
  )
}

function EntryCardSkeleton() {
  return (
    <div className="p-5 rounded-2xl bg-card animate-pulse">
      <div className="h-5 bg-muted rounded w-3/4 mb-3" />
      <div className="space-y-2 mb-4">
        <div className="h-4 bg-muted rounded w-full" />
        <div className="h-4 bg-muted rounded w-2/3" />
      </div>
      <div className="flex items-center gap-3">
        <div className="h-3 bg-muted rounded w-12" />
        <div className="h-5 bg-muted rounded-full w-16" />
        <div className="h-5 bg-muted rounded-full w-12" />
      </div>
    </div>
  )
}
