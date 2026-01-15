interface VADConfig {
  sampleRate?: number
  chunkDuration?: number
  silenceThreshold?: number
  silenceDuration?: number
  minSpeechDuration?: number
}

interface UseVADOptions {
  onSpeechStart?: () => void
  onAudioChunk?: (chunk: ArrayBuffer) => void
  onSpeechEnd?: () => void
  config?: VADConfig
}

interface UseVADReturn {
  isRecording: boolean
  isSpeaking: boolean
  audioLevel: number
  error: string | null
  startRecording: () => Promise<void>
  stopRecording: () => void
}

export function useVAD(options: UseVADOptions): UseVADReturn
export default useVAD
