import type { Entry } from "@/types/entry"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface EntryFooterProps {
  entry: Entry
}

export function EntryFooter({ entry: _entry }: EntryFooterProps) {
  const handleClose = () => {
    window.history.back()
  }

  return (
    <footer className="fixed bottom-0 left-0 right-0 md:left-20 bg-background/80 backdrop-blur-xl border-t border-border/50 px-6 py-4">
      <div className="max-w-[800px] mx-auto">
        <div className="flex items-center justify-end gap-3">
          <Button
            variant="secondary"
            size="icon"
            onClick={handleClose}
            className="rounded-full w-12 h-12"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </footer>
  )
}
