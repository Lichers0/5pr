"use client"

import { useEffect, type ReactNode } from "react"
import type { Entry } from "@/lib/mock-data"
import { AudioPlayer } from "@/components/entry/audio-player"
import { EntryControls } from "@/components/entry/entry-mobile-controls"
import { EntryDesktopPlayButton } from "@/components/entry/entry-desktop-play-button"
import { usePlayback } from "@/lib/playback-context"

interface EntryPageClientProps {
  entry: Entry
  children: ReactNode
}

export function EntryPageClient({ entry, children }: EntryPageClientProps) {
  const { isPlaying, setIsPlaying, togglePlay, progress, setProgress, setDuration } = usePlayback()

  useEffect(() => {
    setDuration(entry.duration)
    setProgress(0)
    return () => {
      setIsPlaying(false)
      setProgress(0)
    }
  }, [entry.duration, setDuration, setProgress, setIsPlaying])

  return (
    <>
      <AudioPlayer entry={entry} isPlaying={isPlaying} onTogglePlay={togglePlay} progress={progress} />
      {children}
      <EntryControls />
      <EntryDesktopPlayButton />
    </>
  )
}
