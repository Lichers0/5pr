import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { useVAD } from "@/sts_bridge/hooks/useVAD"
import { useVoiceChannel } from "@/sts_bridge/hooks/useVoiceChannel"

interface VoiceRecordingContextType {
  isRecording: boolean
  connectionStatus: string
  isConnected: boolean
  startRecording: () => void
  stopRecording: () => void
  toggleRecording: () => void
  transcribedText: string
  clearTranscribedText: () => void
}

const VoiceRecordingContext = createContext<VoiceRecordingContextType | null>(null)

export function VoiceRecordingProvider({ children }: { children: ReactNode }) {
  const [transcribedText, setTranscribedText] = useState("")

  // Handle transcription events from WebSocket
  const handleVoiceEvent = useCallback((event: string, payload: Record<string, unknown>) => {
    if (event === "user_message" && payload.text) {
      setTranscribedText((prev) => {
        const newText = payload.text as string
        return prev ? `${prev} ${newText}` : newText
      })
    }
  }, [])

  const { connectionStatus, sendAudio, endSpeech } = useVoiceChannel({
    language: "ru",
    onEvent: handleVoiceEvent,
  })

  const { isRecording, startRecording, stopRecording } = useVAD({
    onAudioChunk: sendAudio,
    onSpeechEnd: endSpeech,
  })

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
      startRecording: () => {},
      stopRecording: () => {},
      toggleRecording: () => {},
      transcribedText: "",
      clearTranscribedText: () => {},
    }
  }
  return context
}
