import type { ReactNode } from "react"
import { Head } from "@inertiajs/react"
import { RecordingInterface } from "@/components/record/recording-interface"

export default function RecordPage() {
  return (
    <>
      <Head title="Запись — MindStream" />
      <RecordingInterface />
    </>
  )
}

// Override layout - Record page should not have the shell
RecordPage.layout = (page: ReactNode) => page
