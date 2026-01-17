import type { ReactNode } from "react"
import type { Entry } from "@/types/entry"

interface EntryPageClientProps {
  entry: Entry
  children: ReactNode
}

export function EntryPageClient({ entry: _entry, children }: EntryPageClientProps) {
  return (
    <>
      {children}
    </>
  )
}
