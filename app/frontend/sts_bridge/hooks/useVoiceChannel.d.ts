interface UseVoiceChannelOptions {
  language?: string
  sessionId?: string
  channelName?: string
  onEvent?: (event: string, payload: Record<string, unknown>) => void
}

interface UseVoiceChannelReturn {
  state: string
  connectionStatus: string
  audioQueue: ArrayBuffer[]
  chunksSent: number
  lastError: string | null
  sendAudio: (audioChunk: ArrayBuffer) => void
  endSpeech: () => void
  stopGeneration: () => void
  clearAudioQueue: () => void
  setLanguage: (lang: string) => void
  speak: (text: string) => void
  generate: (prompt: string) => void
  consumeAudio: () => ArrayBuffer | null
  resetChunkCounter: () => void
}

export function useVoiceChannel(options: UseVoiceChannelOptions): UseVoiceChannelReturn
export default useVoiceChannel
