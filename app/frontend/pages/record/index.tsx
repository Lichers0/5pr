import type { ReactNode } from "react"
import { Head } from "@inertiajs/react"
import { VoiceRecordingProvider } from "@/lib/voice-recording-context"
import { RecordingInterface } from "@/components/record/recording-interface"

export default function RecordPage() {
  return (
    <VoiceRecordingProvider>
      <Head title="Record — MindStream" />
      <RecordingInterface />
    </VoiceRecordingProvider>
  )
}

// Override layout - Record page should not have the shell
RecordPage.layout = (page: ReactNode) => page
