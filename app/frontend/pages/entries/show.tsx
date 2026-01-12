import { Head } from '@inertiajs/react'
import { getEntryById } from "@/lib/mock-data"
import { EntryHeader } from "@/components/entry/entry-header"
import { EntryContent } from "@/components/entry/entry-content"
import { EntryFooter } from "@/components/entry/entry-footer"
import { EntrySynthesis } from "@/components/entry/entry-synthesis"
import { EntryPageClient } from "@/components/entry/entry-page-client"

interface EntryPageProps {
  id: string
}

export default function EntryPage({ id }: EntryPageProps) {
  const entry = getEntryById(id)

  if (!entry) {
    return <div className="p-8 text-center">Entry not found</div>
  }

  return (
    <>
      <Head title={`${entry.title} — MindStream`} />
      <div className="min-h-dvh pb-24">
        <div className="max-w-[800px] mx-auto">
          <EntryHeader entry={entry} />
          <EntryPageClient entry={entry}>
            <div className="px-6 py-6 space-y-8">
              <EntrySynthesis entry={entry} />
              <EntryContent entry={entry} />
            </div>
            <EntryFooter entry={entry} />
          </EntryPageClient>
        </div>
      </div>
    </>
  )
}
