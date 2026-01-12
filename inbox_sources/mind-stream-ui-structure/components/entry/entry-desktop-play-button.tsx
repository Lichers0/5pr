"use client"

import { cn } from "@/lib/utils"
import { usePlayback } from "@/lib/playback-context"
import { Play, Square } from "lucide-react"

export function EntryDesktopPlayButton() {
  const { isPlaying, togglePlay } = usePlayback()

  return (
    <div
      className="hidden md:block fixed bottom-8 z-50"
      style={{
        right: "max(2rem, calc(50% - 420px - 72px - 24px))",
      }}
    >
      <button
        onClick={togglePlay}
        className={cn(
          "w-18 h-18 rounded-full",
          "bg-primary text-primary-foreground",
          "border-foreground border",
          "flex items-center justify-center",
          "shadow-xl shadow-primary/30",
          "ring-4 ring-primary/20",
          "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
          "active:scale-95",
          "transition-all duration-200",
        )}
        aria-label={isPlaying ? "Остановить" : "Воспроизвести"}
      >
        {isPlaying ? <Square className="w-7 h-7 fill-current" /> : <Play className="w-8 h-8 ml-1 fill-current" />}
      </button>
    </div>
  )
}
