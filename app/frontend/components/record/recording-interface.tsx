import { useState, useEffect, useCallback } from "react"
import { router } from "@inertiajs/react"
import { cn } from "@/lib/utils"
import { formatDuration } from "@/lib/mock-data"
import { X, Check } from "lucide-react"
import { useVoiceRecording } from "@/lib/voice-recording-context"
import { ConnectionIndicator } from "./connection-indicator"
import { TranscriptionDisplay } from "./transcription-display"

export function RecordingInterface() {
  const {
    isRecording,
    isConnected,
    startRecording,
    stopRecording,
    transcribedText,
    clearTranscribedText,
  } = useVoiceRecording()

  const [seconds, setSeconds] = useState(0)
  const [audioLevel, setAudioLevel] = useState(0)
  const [isSaving, setIsSaving] = useState(false)

  // Start recording automatically on mount
  useEffect(() => {
    const timer = setTimeout(() => startRecording(), 300)
    return () => clearTimeout(timer)
  }, [startRecording])

  // Timer
  useEffect(() => {
    if (!isRecording) return
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(interval)
  }, [isRecording])

  // Simulate audio level changes (will be replaced with real audio analysis)
  useEffect(() => {
    if (!isRecording) return
    const interval = setInterval(() => {
      setAudioLevel(Math.random() * 0.8 + 0.2)
    }, 100)
    return () => clearInterval(interval)
  }, [isRecording])

  const handleCancel = useCallback(() => {
    stopRecording()
    clearTranscribedText()
    router.visit("/")
  }, [stopRecording, clearTranscribedText])

  const handleSave = useCallback(async () => {
    if (!transcribedText.trim() || isSaving) return

    setIsSaving(true)
    stopRecording()

    router.post(
      "/entries",
      { content: transcribedText },
      {
        onError: (errors) => {
          console.error("Save failed:", errors)
          setIsSaving(false)
          alert("Failed to save entry. Please try again.")
        },
      }
    )
  }, [transcribedText, isSaving, stopRecording])

  const canSave = transcribedText.trim().length > 0 && !isSaving

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Header: Timer + Connection Indicator */}
      <div className="flex items-center justify-center gap-2 pt-8">
        <ConnectionIndicator isConnected={isConnected} />
        <span className="text-sm text-muted-foreground font-mono">
          {formatDuration(seconds)}
        </span>
      </div>

      {/* Transcription Display - Upper Third */}
      <div className="flex-1 max-h-[33vh] px-8 pt-8 overflow-hidden">
        <TranscriptionDisplay text={transcribedText} className="h-full" />
      </div>

      {/* Pulsing Sphere Visualization - Center */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-48 h-48 flex items-center justify-center">
          {/* Outer rings */}
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={cn(
                "absolute rounded-full border border-primary/20",
                "transition-all duration-300 ease-out"
              )}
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
              "shadow-lg shadow-primary/30"
            )}
            style={{
              transform: isRecording
                ? `scale(${1 + audioLevel * 0.15})`
                : "scale(0.9)",
            }}
          >
            <WaveformIcon
              className="w-12 h-12 text-primary-foreground"
              level={audioLevel}
            />
          </div>
        </div>
      </div>

      {/* Bottom Buttons */}
      <div className="flex items-center justify-between px-12 pb-12">
        {/* Cancel Button - Left */}
        <button
          onClick={handleCancel}
          className={cn(
            "w-14 h-14 rounded-full",
            "bg-muted text-muted-foreground",
            "flex items-center justify-center",
            "hover:bg-muted/80 hover:scale-105 active:scale-95",
            "transition-all duration-200"
          )}
          aria-label="Cancel"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Save Button - Right */}
        <button
          onClick={handleSave}
          disabled={!canSave}
          className={cn(
            "w-14 h-14 rounded-full",
            "bg-primary text-primary-foreground",
            "flex items-center justify-center",
            "hover:bg-primary/90 hover:scale-105 active:scale-95",
            "transition-all duration-200",
            "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          )}
          aria-label="Save"
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          ) : (
            <Check className="w-6 h-6" />
          )}
        </button>
      </div>
    </div>
  )
}

function WaveformIcon({
  className,
  level,
}: {
  className?: string
  level: number
}) {
  const bars = [0.3, 0.6, 1, 0.7, 0.4]

  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      {bars.map((height, i) => {
        const baseHeight = height * 12
        const animatedHeight = baseHeight * (0.5 + level * 0.5)
        const y = 12 - animatedHeight / 2
        return (
          <rect
            key={i}
            x={2 + i * 4.5}
            y={y}
            width={2.5}
            height={animatedHeight}
            rx={1.25}
          />
        )
      })}
    </svg>
  )
}
