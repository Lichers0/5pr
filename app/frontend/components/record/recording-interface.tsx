import { useState, useEffect, useCallback } from "react"
import { router } from "@inertiajs/react"
import { cn } from "@/lib/utils"
import { formatDuration } from "@/lib/mock-data"
import { X, Check } from "lucide-react"
import { useVoiceRecording } from "@/lib/voice-recording-context"
import { ConnectionIndicator } from "./connection-indicator"
import { TranscriptionDisplay } from "./transcription-display"
import { StatusIndicator } from "./status-indicator"

export function RecordingInterface() {
  const {
    isRecording,
    isConnected,
    audioLevel,
    processingStatus,
    startRecording,
    stopRecording,
    transcribedText,
    clearTranscribedText,
  } = useVoiceRecording()

  const [seconds, setSeconds] = useState(0)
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
      {/* Header: Connection + Timer + Status */}
      <div className="flex items-center justify-center gap-4 pt-8">
        <ConnectionIndicator isConnected={isConnected} />
        <span className="text-sm text-muted-foreground font-mono">
          {formatDuration(seconds)}
        </span>
        <StatusIndicator status={processingStatus} />
      </div>

      {/* Transcription Display */}
      <div className="pt-8">
        <div className="max-w-[800px] mx-auto px-4">
          <TranscriptionDisplay text={transcribedText} maxLines={3} />
        </div>
      </div>

      {/* Atom Visualization - Center */}
      <div className="flex-1 flex items-center justify-center">
        <AtomIndicator audioLevel={audioLevel / 100} isRecording={isRecording} />
      </div>

      {/* Bottom Buttons */}
      <div className="max-w-[800px] mx-auto w-full px-4 pb-12">
        <div className="flex items-center justify-between">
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
    </div>
  )
}

function AtomIndicator({
  audioLevel,
  isRecording,
}: {
  audioLevel: number
  isRecording: boolean
}) {
  // Satellites move only when there's voice input
  const isActive = audioLevel > 0.05

  const orbits = [
    { rotation: 0, duration: 3.5 },
    { rotation: 60, duration: 4 },
    { rotation: 120, duration: 4.5 },
  ]

  return (
    <div className="relative w-[360px] h-[360px] flex items-center justify-center">
      {/* Orbit rings with electrons */}
      {orbits.map((orbit, i) => (
        <div
          key={i}
          className="absolute w-40 h-40 rounded-full"
          style={{
            border: '2px solid rgba(232, 146, 58, 0.15)',
            boxShadow: 'inset 0 0 30px rgba(232, 146, 58, 0.08)',
            transform: `rotateY(${orbit.rotation}deg) rotateX(70deg)`,
            opacity: isRecording ? 1 : 0.3,
            transition: 'opacity 0.3s ease-out',
          }}
        >
          {/* Trail effect */}
          <div
            className="absolute top-1/2 left-0 w-[36px] h-[12px] rounded-[6px] -mt-[6px] -ml-[4px]"
            style={{
              background: 'linear-gradient(to left, rgba(232, 146, 58, 0.7), transparent)',
              filter: 'blur(3px)',
              animation: `atomOrbit2x ${orbit.duration}s linear infinite`,
              animationPlayState: isActive ? 'running' : 'paused',
              animationDelay: `${i * -2.6}s`,
              opacity: isActive ? 1 : 0.5,
              transition: 'opacity 0.3s ease-out',
            }}
          />
          {/* Electron */}
          <div
            className="absolute top-1/2 left-0 w-[14px] h-[14px] rounded-full -mt-[7px] -ml-[7px]"
            style={{
              background: 'radial-gradient(circle, #ffecd9, #e8923a)',
              boxShadow: '0 0 20px rgba(232, 146, 58, 0.8)',
              animation: `atomOrbit2x ${orbit.duration}s linear infinite`,
              animationPlayState: isActive ? 'running' : 'paused',
              animationDelay: `${i * -2.6}s`,
            }}
          />
        </div>
      ))}

      {/* Glowing nucleus */}
      <div
        className="w-[68px] h-[68px] rounded-full transition-all duration-800 ease-out"
        style={{
          background: 'radial-gradient(circle at 30% 30%, #e8d4b8, #d4956a, #c87a3a)',
          boxShadow: `
            0 0 ${40 + audioLevel * 20}px rgba(200, 122, 58, 0.25),
            0 0 ${70 + audioLevel * 30}px rgba(200, 122, 58, 0.12)
          `,
          transform: `scale(${0.95 + audioLevel * 0.08})`,
        }}
      />
    </div>
  )
}
