import { EntryTimeline } from "@/components/stream/entry-timeline"
import { CalendarPicker } from "@/components/stream/calendar-picker"

export default function StreamPage() {
  return (
    <div className="min-h-dvh">
      <EntryTimeline />
      <CalendarPicker />
    </div>
  )
}
