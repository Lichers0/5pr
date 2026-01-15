import { Link, usePage } from "@inertiajs/react"
import { Mic, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { useVoiceRecording } from "@/lib/voice-recording-context"

function WaveIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M2 12h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V8a2 2 0 0 1 2-2h2" />
    </svg>
  )
}

export function FloatingRecordButton() {
  const { url } = usePage()
  const isSearchPage = url === "/search"
  const isSettingsPage = url === "/settings"
  const { isRecording, toggleRecording, isConnected } = useVoiceRecording()

  if (isSettingsPage) {
    return (
      <button
        className={cn(
          "hidden md:flex z-50",
          "fixed bottom-8",
          "w-18 h-18 rounded-full",
          "bg-primary text-primary-foreground",
          "border-foreground border",
          "items-center justify-center",
          "shadow-xl shadow-primary/30",
          "ring-4 ring-primary/20",
          "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
          "active:scale-95",
          "transition-all duration-200",
        )}
        style={{
          right: "max(2rem, calc(50% - 420px - 72px - 24px))",
        }}
        aria-label="Сохранить настройки"
      >
        <Check className="w-8 h-8" strokeWidth={3} />
      </button>
    )
  }

  if (isSearchPage) {
    return (
      <button
        onClick={toggleRecording}
        disabled={!isConnected}
        className={cn(
          "hidden md:flex z-50",
          "fixed bottom-8",
          "w-18 h-18 rounded-full",
          "border-foreground border",
          "items-center justify-center",
          "active:scale-95",
          "transition-all duration-200",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          isRecording
            ? "bg-red-500 text-white shadow-xl shadow-red-500/30 ring-4 ring-red-500/20 hover:shadow-2xl hover:shadow-red-500/40 hover:ring-red-500/30"
            : "bg-primary text-primary-foreground shadow-xl shadow-primary/30 ring-4 ring-primary/20 hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
        )}
        style={{
          right: "max(2rem, calc(50% - 420px - 72px - 24px))",
        }}
        aria-label={isRecording ? "Остановить запись" : "Голосовой поиск"}
      >
        <Mic className={cn("w-8 h-8", isRecording && "animate-pulse")} />
      </button>
    )
  }

  return (
    <Link
      href="/record"
      className={cn(
        "hidden md:flex z-50",
        "fixed bottom-8",
        "w-18 h-18 rounded-full",
        "bg-primary text-primary-foreground",
        "border-foreground border",
        "items-center justify-center",
        "shadow-xl shadow-primary/30",
        "ring-4 ring-primary/20",
        "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
        "active:scale-95",
        "transition-all duration-200",
      )}
      style={{
        right: "max(2rem, calc(50% - 420px - 72px - 24px))",
      }}
      aria-label="Записать мысль"
    >
      <WaveIcon className="w-8 h-8" />
    </Link>
  )
}
