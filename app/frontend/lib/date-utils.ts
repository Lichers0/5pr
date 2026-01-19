import type { Entry, PresetKey } from "@/types"

// Preset labels in Russian
export const PRESET_LABELS: Record<PresetKey, string> = {
  today: "Сегодня",
  yesterday: "Вчера",
  thisWeek: "На этой неделе",
  lastWeek: "На прошлой неделе",
  thisMonth: "В этом месяце",
  lastMonth: "В прошлом месяце",
  thisYear: "В этом году",
  earlier: "Ранее",
}

// Fixed order for preset groups
export const PRESET_ORDER: PresetKey[] = [
  "today",
  "yesterday",
  "thisWeek",
  "lastWeek",
  "thisMonth",
  "lastMonth",
  "thisYear",
  "earlier",
]

// Get start of week (Monday)
function getStartOfWeek(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

// Determine which preset group a date belongs to
export function getPresetKey(date: Date): PresetKey {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const entryDate = new Date(date)
  const entryDay = new Date(entryDate.getFullYear(), entryDate.getMonth(), entryDate.getDate())

  // Today
  if (entryDay.getTime() === today.getTime()) {
    return "today"
  }

  // Yesterday
  if (entryDay.getTime() === yesterday.getTime()) {
    return "yesterday"
  }

  const thisWeekStart = getStartOfWeek(now)
  const lastWeekStart = new Date(thisWeekStart)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)

  // This week (excluding today and yesterday)
  if (entryDay >= thisWeekStart && entryDay < today) {
    return "thisWeek"
  }

  // Last week
  if (entryDay >= lastWeekStart && entryDay < thisWeekStart) {
    return "lastWeek"
  }

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  // This month (excluding this/last week)
  if (entryDay >= thisMonthStart && entryDay < lastWeekStart) {
    return "thisMonth"
  }

  // Last month
  if (entryDay >= lastMonthStart && entryDay < thisMonthStart) {
    return "lastMonth"
  }

  const thisYearStart = new Date(now.getFullYear(), 0, 1)

  // This year (excluding this/last month)
  if (entryDay >= thisYearStart && entryDay < lastMonthStart) {
    return "thisYear"
  }

  return "earlier"
}

// Group entries by preset
export function groupEntriesByPreset(entries: Entry[]): Map<PresetKey, Entry[]> {
  const groups = new Map<PresetKey, Entry[]>()

  for (const entry of entries) {
    const date = new Date(entry.created_at)
    const key = getPresetKey(date)

    if (!groups.has(key)) {
      groups.set(key, [])
    }
    groups.get(key)!.push(entry)
  }

  return groups
}

// Group entries by specific date (for custom period filter)
export function groupEntriesByDate(entries: Entry[]): Map<string, Entry[]> {
  const groups = new Map<string, Entry[]>()

  for (const entry of entries) {
    const date = new Date(entry.created_at)
    const key = formatDateLabel(date)

    if (!groups.has(key)) {
      groups.set(key, [])
    }
    groups.get(key)!.push(entry)
  }

  return groups
}

// Format date for group label (e.g., "16 января")
export function formatDateLabel(date: Date): string {
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  })
}

// Greeting based on time of day
export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return "Доброе утро"
  if (hour >= 12 && hour < 18) return "Добрый день"
  if (hour >= 18 && hour < 23) return "Добрый вечер"
  return "Доброй ночи"
}

// Format time for entry card
export function formatEntryTime(date: Date): string {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const entryDate = new Date(date)
  const entryDay = new Date(entryDate.getFullYear(), entryDate.getMonth(), entryDate.getDate())

  // Today: show only time (HH:mm)
  if (entryDay.getTime() === today.getTime()) {
    return entryDate.toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Other days: D MMM, HH:mm
  return entryDate.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}

// Format date for API request (YYYY-MM-DD) in local timezone
export function formatDateForApi(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

// Format date (e.g., "16 января")
export function formatDate(date: Date): string {
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  })
}

// Format time (e.g., "14:30")
export function formatTime(date: Date): string {
  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  })
}
