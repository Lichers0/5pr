import { Head } from "@inertiajs/react"
import { EntryTimeline } from "@/components/stream/entry-timeline"

export default function StreamPage() {
  return (
    <>
      <Head title="Поток — MindStream" />
      <div className="min-h-dvh">
        <EntryTimeline />
      </div>
    </>
  )
}
