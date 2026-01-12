"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"

interface PlaybackContextType {
  isPlaying: boolean
  setIsPlaying: (playing: boolean) => void
  togglePlay: () => void
  progress: number
  setProgress: (progress: number) => void
  duration: number
  setDuration: (duration: number) => void
}

const PlaybackContext = createContext<PlaybackContextType | null>(null)

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(120) // default 2 min

  const togglePlay = useCallback(() => setIsPlaying((prev) => !prev), [])

  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false)
          return 0
        }
        return prev + 100 / duration // 1% per second based on duration
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isPlaying, duration])

  return (
    <PlaybackContext.Provider
      value={{ isPlaying, setIsPlaying, togglePlay, progress, setProgress, duration, setDuration }}
    >
      {children}
    </PlaybackContext.Provider>
  )
}

export function usePlayback() {
  const context = useContext(PlaybackContext)
  if (!context) {
    return {
      isPlaying: false,
      setIsPlaying: () => {},
      togglePlay: () => {},
      progress: 0,
      setProgress: () => {},
      duration: 120,
      setDuration: () => {},
    }
  }
  return context
}
