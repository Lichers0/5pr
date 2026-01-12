"use client"

import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Download, HardDrive } from "lucide-react"

interface DataSectionProps {
  storeAudio: boolean
  onStoreAudioChange: (value: boolean) => void
}

export function DataSection({ storeAudio, onStoreAudioChange }: DataSectionProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Данные</h2>

      <div className="p-5 rounded-2xl bg-card space-y-5">
        {/* Export */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Download className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Экспорт всего</p>
              <p className="text-xs text-muted-foreground">JSON, PDF или TXT</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="bg-transparent">
            Скачать
          </Button>
        </div>

        <div className="h-px bg-border" />

        {/* Store audio */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HardDrive className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Хранить аудио</p>
              <p className="text-xs text-muted-foreground">Сохранять исходные записи</p>
            </div>
          </div>
          <Switch checked={storeAudio} onCheckedChange={onStoreAudioChange} />
        </div>
      </div>
    </section>
  )
}
