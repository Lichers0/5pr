"use client"

import type React from "react"

import { usePathname } from "next/navigation"
import { BottomNav } from "./bottom-nav"
import { FloatingRecordButton } from "./floating-record-button"
import { PlaybackProvider } from "@/lib/playback-context"

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname()
  const isRecording = pathname === "/record"
  const isEntryPage = pathname.startsWith("/entry/")

  return (
    <PlaybackProvider>
      <div className="min-h-dvh flex flex-col bg-background">
        <main className="flex-1 pb-20 md:pb-0 md:pl-20">{children}</main>

        {!isRecording && (
          <>
            <BottomNav />
            {!isEntryPage && <FloatingRecordButton />}
          </>
        )}
      </div>
    </PlaybackProvider>
  )
}
