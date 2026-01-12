import { useState, useMemo } from "react"
import type { Entry } from "@/lib/mock-data"
import { formatDuration } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

interface AudioPlayerProps {
  entry: Entry
  isPlaying?: boolean
  onTogglePlay?: () => void
  progress?: number
}

export function AudioPlayer({ entry, isPlaying: _isPlaying = false, onTogglePlay: _onTogglePlay, progress = 0 }: AudioPlayerProps) {
  const [speed, setSpeed] = useState(1)
  const speeds = [1, 1.5, 2]

  const waveformBars = 80
  const bars = useMemo(
    () =>
      Array.from({ length: waveformBars }, (_, i) => {
        const x = i / waveformBars
        const wave1 = Math.sin(x * Math.PI * 3) * 0.4
        const wave2 = Math.sin(x * Math.PI * 7 + 1) * 0.25
        const wave3 = Math.sin(x * Math.PI * 13 + 2) * 0.15
        const envelope = Math.sin(x * Math.PI)
        const height = 15 + (wave1 + wave2 + wave3 + 0.8) * envelope * 40
        return Math.max(8, Math.min(95, height))
      }),
    [],
  )

  return (
    <div className="sticky top-14 z-20 bg-background/95 backdrop-blur-xl border-b border-border/50 px-6 py-4">
      <div className="flex items-center gap-4">
        <div className="flex-1 flex items-end justify-between h-10 gap-[2px]">
          {bars.map((height, i) => (
            <div
              key={i}
              className={cn(
                "w-[2px] rounded-full transition-colors",
                (i / waveformBars) * 100 < progress ? "bg-primary" : "bg-muted-foreground/30",
              )}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>

        {/* Time & Speed */}
        <div className="shrink-0 flex items-center gap-3">
          <span className="text-xs text-muted-foreground font-mono">{formatDuration(entry.duration)}</span>
          <button
            onClick={() => setSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length])}
            className="text-xs font-medium px-2 py-1 rounded bg-secondary text-secondary-foreground hover:bg-accent transition-colors"
          >
            {speed}x
          </button>
        </div>
      </div>
    </div>
  )
}
