import type { ReactNode } from "react"
import { usePage } from "@inertiajs/react"
import { BottomNav } from "./bottom-nav"
import { FloatingRecordButton } from "./floating-record-button"
import { PlaybackProvider } from "@/lib/playback-context"
import { VoiceRecordingProvider } from "@/lib/voice-recording-context"

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const { url } = usePage()
  const isRecording = url === "/record"
  const isEntryPage = url.startsWith("/entries/")

  return (
    <PlaybackProvider>
      <VoiceRecordingProvider>
        <div className="min-h-dvh flex flex-col bg-background">
          <main className="flex-1 pb-20 md:pb-0 md:pl-20">{children}</main>
          {!isRecording && (
            <>
              <BottomNav />
              {!isEntryPage && <FloatingRecordButton />}
            </>
          )}
        </div>
      </VoiceRecordingProvider>
    </PlaybackProvider>
  )
}
