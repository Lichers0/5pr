import { useState } from "react"
import type { Entry } from "@/types/entry"
import { formatDate, formatTime } from "@/lib/date-utils"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Pencil, Trash2, Calendar } from "lucide-react"
import { ChangeDateDialog } from "./change-date-dialog"
import { EditEntryDialog, type EditEntryData } from "./edit-entry-dialog"

interface EntryHeaderProps {
  entry: Entry
  onUpdate: (entry: Entry) => void
}

export function EntryHeader({ entry, onUpdate }: EntryHeaderProps) {
  const [showDateDialog, setShowDateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)

  const createdAt = new Date(entry.created_at)

  const handleDateSave = async (date: Date) => {
    const { updateEntry } = await import("@/lib/api")
    const updated = await updateEntry(entry.id, {
      created_at: date.toISOString(),
    })
    onUpdate(updated)
  }

  const handleEditSave = async (data: EditEntryData) => {
    const { updateEntry } = await import("@/lib/api")
    const updated = await updateEntry(entry.id, data)
    onUpdate(updated)
  }

  return (
    <>
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Spacer to keep date centered */}
          <div className="w-10" />

          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              {formatDate(createdAt)}, {formatTime(createdAt)}
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Меню">
                <MoreHorizontal className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
                <Pencil className="w-4 h-4 mr-2" />
                Редактировать
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowDateDialog(true)}>
                <Calendar className="w-4 h-4 mr-2" />
                Изменить дату
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Удалить
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <ChangeDateDialog
        entry={entry}
        open={showDateDialog}
        onOpenChange={setShowDateDialog}
        onSave={handleDateSave}
      />

      <EditEntryDialog
        entry={entry}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSave={handleEditSave}
      />
    </>
  )
}
