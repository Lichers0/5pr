import { mockEntries, getRelativeTimeGroup } from "@/lib/mock-data"
import { EntryCard } from "./entry-card"
import { StreamHeader } from "./stream-header"

export function EntryTimeline() {
  const groupedEntries = mockEntries.reduce(
    (groups, entry) => {
      const group = getRelativeTimeGroup(entry.createdAt)
      if (!groups[group]) groups[group] = []
      groups[group].push(entry)
      return groups
    },
    {} as Record<string, typeof mockEntries>,
  )

  const groupOrder = ["Сегодня", "Вчера", "На этой неделе", "Ранее"]

  return (
    <div className="px-4 pb-8 space-y-8 max-w-[800px] mx-auto">
      <StreamHeader />
      {groupOrder.map((groupName) => {
        const entries = groupedEntries[groupName]
        if (!entries?.length) return null

        return (
          <section key={groupName}>
            <h2 className="text-sm font-medium text-muted-foreground mb-4 px-2">{groupName}</h2>
            <div className="space-y-3">
              {entries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
