import { useState } from 'react'
import { Head } from '@inertiajs/react'
import type { Entry } from "@/types/entry"
import { EntryHeader } from "@/components/entry/entry-header"
import { EntryContent } from "@/components/entry/entry-content"
import { EntryFooter } from "@/components/entry/entry-footer"
import { EntrySynthesis } from "@/components/entry/entry-synthesis"
import { EntryPageClient } from "@/components/entry/entry-page-client"

interface EntryPageProps {
  entry: Entry
}

export default function EntryPage({ entry: initialEntry }: EntryPageProps) {
  const [entry, setEntry] = useState(initialEntry)

  return (
    <>
      <Head title={`${entry.title || 'Запись'} — MindStream`} />
      <div className="min-h-dvh pb-24">
        <div className="max-w-[800px] mx-auto">
          <EntryHeader entry={entry} onUpdate={setEntry} />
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
