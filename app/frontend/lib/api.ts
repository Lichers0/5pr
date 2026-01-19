import type { EntriesResponse, DateRange, Entry, Sentiment } from "@/types"
import { formatDateForApi } from "./date-utils"

interface FetchEntriesParams {
  page?: number
  perPage?: number
  dateRange?: DateRange
}

export async function fetchEntries({
  page = 1,
  perPage = 20,
  dateRange,
}: FetchEntriesParams = {}): Promise<EntriesResponse> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  if (dateRange?.startDate && dateRange?.endDate) {
    params.set("start_date", formatDateForApi(dateRange.startDate))
    params.set("end_date", formatDateForApi(dateRange.endDate))
    params.set("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone)
  }

  const response = await fetch(`/api/entries?${params}`)

  if (!response.ok) {
    throw new Error(`Failed to fetch entries: ${response.statusText}`)
  }

  return response.json()
}

interface UpdateEntryParams {
  title?: string
  content?: string
  sentiment?: Sentiment
  tags?: string[]
  structured_text?: string[]
  created_at?: string
}

export async function updateEntry(
  id: number,
  data: UpdateEntryParams
): Promise<Entry> {
  const response = await fetch(`/api/entries/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": getCSRFToken(),
    },
    body: JSON.stringify({ entry: data }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.errors?.join(", ") || "Failed to update entry")
  }

  const result = await response.json()
  return result.entry
}

function getCSRFToken(): string {
  const meta = document.querySelector('meta[name="csrf-token"]')
  return meta?.getAttribute("content") || ""
}
