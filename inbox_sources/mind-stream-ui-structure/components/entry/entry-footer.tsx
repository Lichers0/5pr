import Link from "next/link"
import type { Entry } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { Share2, MessageCircle } from "lucide-react"

interface EntryFooterProps {
  entry: Entry
}

export function EntryFooter({ entry }: EntryFooterProps) {
  return (
    <footer className="fixed bottom-0 left-0 right-0 md:left-20 bg-background/80 backdrop-blur-xl border-t border-border/50 px-6 py-4">
      <div className="max-w-[800px] mx-auto">
        <div className="flex items-center gap-3">
          
          
        </div>
      </div>
    </footer>
  )
}
