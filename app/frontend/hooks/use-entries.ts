import { useState, useCallback, useEffect } from "react"
import type { Entry, EntriesMeta, DateRange } from "@/types"
import { fetchEntries } from "@/lib/api"

interface UseEntriesOptions {
  perPage?: number
  dateRange?: DateRange
}

interface UseEntriesReturn {
  entries: Entry[]
  meta: EntriesMeta | null
  isLoading: boolean
  isLoadingMore: boolean
  error: string | null
  loadMore: () => Promise<void>
  refresh: () => Promise<void>
  setDateRange: (range: DateRange) => void
}

export function useEntries({ perPage = 20, dateRange: initialDateRange }: UseEntriesOptions = {}): UseEntriesReturn {
  const [entries, setEntries] = useState<Entry[]>([])
  const [meta, setMeta] = useState<EntriesMeta | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState<DateRange>(initialDateRange ?? { startDate: null, endDate: null })

  const loadEntries = useCallback(
    async (page: number, append = false) => {
      try {
        if (page === 1) {
          setIsLoading(true)
        } else {
          setIsLoadingMore(true)
        }
        setError(null)

        const response = await fetchEntries({ page, perPage, dateRange })

        setEntries((prev) => (append ? [...prev, ...response.entries] : response.entries))
        setMeta(response.meta)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load entries")
      } finally {
        setIsLoading(false)
        setIsLoadingMore(false)
      }
    },
    [perPage, dateRange]
  )

  const loadMore = useCallback(async () => {
    if (!meta?.has_next_page || isLoadingMore) return
    await loadEntries(meta.current_page + 1, true)
  }, [meta, isLoadingMore, loadEntries])

  const refresh = useCallback(async () => {
    setEntries([])
    await loadEntries(1)
  }, [loadEntries])

  // Load on mount and when dateRange changes
  useEffect(() => {
    loadEntries(1)
  }, [loadEntries])

  return {
    entries,
    meta,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
    refresh,
    setDateRange,
  }
}
