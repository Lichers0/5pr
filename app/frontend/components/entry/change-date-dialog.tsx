import { useState } from "react"
import { ru } from "react-day-picker/locale"
import type { Entry } from "@/types/entry"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"

interface ChangeDateDialogProps {
  entry: Entry
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (date: Date) => Promise<void>
}

export function ChangeDateDialog({
  entry,
  open,
  onOpenChange,
  onSave,
}: ChangeDateDialogProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(
    new Date(entry.created_at)
  )
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave(selectedDate)
      onOpenChange(false)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Изменить дату</DialogTitle>
        </DialogHeader>

        <div className="flex justify-center py-4">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            locale={ru}
            disabled={{ after: new Date() }}
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Отмена
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Сохранение..." : "Сохранить"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
