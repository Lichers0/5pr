"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { formatDuration } from "@/lib/mock-data"
import { Square } from "lucide-react"

export function RecordingInterface() {
  const router = useRouter()
  const [isRecording, setIsRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [audioLevel, setAudioLevel] = useState(0)

  // Start recording automatically on mount
  useEffect(() => {
    const timer = setTimeout(() => setIsRecording(true), 300)
    return () => clearTimeout(timer)
  }, [])

  // Timer
  useEffect(() => {
    if (!isRecording) return
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(interval)
  }, [isRecording])

  // Simulate audio level changes
  useEffect(() => {
    if (!isRecording) return
    const interval = setInterval(() => {
      setAudioLevel(Math.random() * 0.8 + 0.2)
    }, 100)
    return () => clearInterval(interval)
  }, [isRecording])

  const handleStop = useCallback(() => {
    setIsRecording(false)
    // Simulate processing and redirect
    setTimeout(() => router.push("/"), 500)
  }, [router])

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center">
      {/* Subtle timer */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2">
        <span className="text-sm text-muted-foreground font-mono">{formatDuration(seconds)}</span>
      </div>

      {/* Pulsing sphere visualization */}
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Outer rings */}
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className={cn("absolute rounded-full border border-primary/20", "transition-all duration-300 ease-out")}
            style={{
              width: `${100 + i * 40 + audioLevel * 30}%`,
              height: `${100 + i * 40 + audioLevel * 30}%`,
              opacity: isRecording ? 0.5 - i * 0.15 : 0,
              transform: `scale(${1 + audioLevel * 0.1 * (3 - i)})`,
            }}
          />
        ))}

        {/* Core sphere */}
        <div
          className={cn(
            "w-32 h-32 rounded-full bg-primary/80",
            "flex items-center justify-center",
            "transition-all duration-150 ease-out",
            "shadow-lg shadow-primary/30",
          )}
          style={{
            transform: isRecording ? `scale(${1 + audioLevel * 0.15})` : "scale(0.9)",
          }}
        >
          <WaveformIcon className="w-12 h-12 text-primary-foreground" level={audioLevel} />
        </div>
      </div>

      {/* Status text */}
      <p className="mt-8 text-muted-foreground text-sm">{isRecording ? "Говорите свободно..." : "Подготовка..."}</p>

      {/* Stop button */}
      <button
        onClick={handleStop}
        disabled={!isRecording}
        className={cn(
          "mt-12 w-16 h-16 rounded-full",
          "bg-foreground text-background",
          "flex items-center justify-center",
          "hover:scale-105 active:scale-95",
          "transition-all duration-200",
          "disabled:opacity-50 disabled:cursor-not-allowed",
        )}
        aria-label="Остановить и сохранить"
      >
        <Square className="w-6 h-6" fill="currentColor" />
      </button>
      <span className="mt-3 text-xs text-muted-foreground">Остановить</span>

      {/* Cancel link */}
      <button
        onClick={() => router.back()}
        className="absolute bottom-8 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Отмена
      </button>
    </div>
  )
}

function WaveformIcon({ className, level }: { className?: string; level: number }) {
  const bars = [0.3, 0.6, 1, 0.7, 0.4]

  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      {bars.map((height, i) => {
        const baseHeight = height * 12
        const animatedHeight = baseHeight * (0.5 + level * 0.5)
        const y = 12 - animatedHeight / 2
        return <rect key={i} x={2 + i * 4.5} y={y} width={2.5} height={animatedHeight} rx={1.25} />
      })}
    </svg>
  )
}
