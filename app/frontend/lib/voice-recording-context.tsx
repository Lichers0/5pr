import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from "react"
import { useVAD } from "@/sts_bridge/hooks/useVAD"
import { useVoiceChannel } from "@/sts_bridge/hooks/useVoiceChannel"

export type ProcessingStatus = "idle" | "listening" | "processing" | "error"

interface VoiceRecordingContextType {
  isRecording: boolean
  connectionStatus: string
  isConnected: boolean
  isSpeaking: boolean
  audioLevel: number
  processingStatus: ProcessingStatus
  startRecording: () => void
  stopRecording: () => void
  toggleRecording: () => void
  transcribedText: string
  clearTranscribedText: () => void
}

const VoiceRecordingContext = createContext<VoiceRecordingContextType | null>(null)

const PROCESSING_TIMEOUT = 10000 // 10 seconds timeout

export function VoiceRecordingProvider({ children }: { children: ReactNode }) {
  const [transcribedText, setTranscribedText] = useState("")
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus>("idle")
  const processingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Clear timeout helper
  const clearProcessingTimeout = useCallback(() => {
    if (processingTimeoutRef.current) {
      clearTimeout(processingTimeoutRef.current)
      processingTimeoutRef.current = null
    }
  }, [])

  // Handle transcription events from WebSocket
  const handleVoiceEvent = useCallback((event: string, payload: Record<string, unknown>) => {
    if (event === "user_message" && payload.text) {
      clearProcessingTimeout()
      setProcessingStatus("listening")
      setTranscribedText((prev) => {
        const newText = payload.text as string
        return prev ? `${prev} ${newText}` : newText
      })
    }
  }, [clearProcessingTimeout])

  const { connectionStatus, sendAudio, endSpeech, lastError } = useVoiceChannel({
    language: "ru",
    onEvent: handleVoiceEvent,
  })

  // Handle speech end - start processing timeout
  const handleSpeechEnd = useCallback(() => {
    setProcessingStatus("processing")
    clearProcessingTimeout()
    processingTimeoutRef.current = setTimeout(() => {
      setProcessingStatus("error")
    }, PROCESSING_TIMEOUT)
    endSpeech()
  }, [endSpeech, clearProcessingTimeout])

  const { isRecording, isSpeaking, audioLevel, startRecording, stopRecording } = useVAD({
    onAudioChunk: sendAudio,
    onSpeechEnd: handleSpeechEnd,
  })

  // Update status based on speaking state
  useEffect(() => {
    if (isRecording && isSpeaking) {
      clearProcessingTimeout()
      setProcessingStatus("listening")
    }
  }, [isRecording, isSpeaking, clearProcessingTimeout])

  // Handle errors
  useEffect(() => {
    if (lastError) {
      setProcessingStatus("error")
    }
  }, [lastError])

  // Cleanup on unmount
  useEffect(() => {
    return () => clearProcessingTimeout()
  }, [clearProcessingTimeout])

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }, [isRecording, startRecording, stopRecording])

  const clearTranscribedText = useCallback(() => {
    setTranscribedText("")
  }, [])

  const isConnected = connectionStatus === "connected"

  return (
    <VoiceRecordingContext.Provider
      value={{
        isRecording,
        connectionStatus,
        isConnected,
        isSpeaking,
        audioLevel,
        processingStatus,
        startRecording,
        stopRecording,
        toggleRecording,
        transcribedText,
        clearTranscribedText,
      }}
    >
      {children}
    </VoiceRecordingContext.Provider>
  )
}

export function useVoiceRecording() {
  const context = useContext(VoiceRecordingContext)
  if (!context) {
    // Return safe defaults when used outside provider
    return {
      isRecording: false,
      connectionStatus: "disconnected",
      isConnected: false,
      isSpeaking: false,
      audioLevel: 0,
      processingStatus: "idle" as ProcessingStatus,
      startRecording: () => {},
      stopRecording: () => {},
      toggleRecording: () => {},
      transcribedText: "",
      clearTranscribedText: () => {},
    }
  }
  return context
}
