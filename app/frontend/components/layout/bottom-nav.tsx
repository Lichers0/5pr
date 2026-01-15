import { Link, usePage } from "@inertiajs/react"
import { cn } from "@/lib/utils"
import { Layers, Search, User, Play, Square, Mic, Check } from "lucide-react"
import { usePlayback } from "@/lib/playback-context"
import { useVoiceRecording } from "@/lib/voice-recording-context"

const navItems = [
  { href: "/", icon: Layers, label: "Поток" },
  { href: "/search", icon: Search, label: "Поиск" },
  { href: "/settings", icon: User, label: "Профиль" },
]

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

export function BottomNav() {
  const { url } = usePage()
  const isEntryPage = url.startsWith("/entries/")
  const isSearchPage = url === "/search"
  const isSettingsPage = url === "/settings"
  const { isPlaying, togglePlay } = usePlayback()
  const { isRecording, toggleRecording, isConnected } = useVoiceRecording()

  return (
    <>
      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
        <div className="bg-background/80 backdrop-blur-xl border-t border-border/50">
          <div className="flex items-center justify-around h-16 px-4">
            {navItems.map((item) => {
              const isActive = url === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-1 p-2 rounded-xl transition-colors",
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </Link>
              )
            })}

            {isEntryPage ? (
              <button
                onClick={togglePlay}
                className={cn(
                  "-mt-14",
                  "w-18 h-18 rounded-full",
                  "bg-primary text-primary-foreground",
                  "border-foreground border",
                  "flex items-center justify-center",
                  "shadow-xl shadow-primary/30",
                  "ring-4 ring-primary/20",
                  "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
                  "active:scale-95",
                  "transition-all duration-200",
                )}
                aria-label={isPlaying ? "Остановить" : "Воспроизвести"}
              >
                {isPlaying ? (
                  <Square className="w-7 h-7 fill-current" />
                ) : (
                  <Play className="w-8 h-8 ml-1 fill-current" />
                )}
              </button>
            ) : isSearchPage ? (
              <button
                onClick={toggleRecording}
                disabled={!isConnected}
                className={cn(
                  "-mt-14",
                  "w-18 h-18 rounded-full",
                  "border-foreground border",
                  "flex items-center justify-center",
                  "active:scale-95",
                  "transition-all duration-200",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  isRecording
                    ? "bg-red-500 text-white shadow-xl shadow-red-500/30 ring-4 ring-red-500/20 hover:shadow-2xl hover:shadow-red-500/40 hover:ring-red-500/30"
                    : "bg-primary text-primary-foreground shadow-xl shadow-primary/30 ring-4 ring-primary/20 hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
                )}
                aria-label={isRecording ? "Остановить запись" : "Голосовой поиск"}
              >
                <Mic className={cn("w-8 h-8", isRecording && "animate-pulse")} />
              </button>
            ) : isSettingsPage ? (
              <button
                className={cn(
                  "-mt-14",
                  "w-18 h-18 rounded-full",
                  "bg-primary text-primary-foreground",
                  "border-foreground border",
                  "flex items-center justify-center",
                  "shadow-xl shadow-primary/30",
                  "ring-4 ring-primary/20",
                  "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
                  "active:scale-95",
                  "transition-all duration-200",
                )}
                aria-label="Сохранить настройки"
              >
                <Check className="w-8 h-8" strokeWidth={3} />
              </button>
            ) : (
              <Link
                href="/record"
                className={cn(
                  "-mt-14",
                  "w-18 h-18 rounded-full",
                  "bg-primary text-primary-foreground",
                  "border-foreground border",
                  "flex items-center justify-center",
                  "shadow-xl shadow-primary/30",
                  "ring-4 ring-primary/20",
                  "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
                  "active:scale-95",
                  "transition-all duration-200",
                )}
                aria-label="Записать мысль"
              >
                <WaveIcon className="w-8 h-8" />
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Desktop Sidebar Nav */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 z-40 w-20 flex-col items-center py-8 bg-background border-r border-border/50">
        <div className="flex flex-col items-center gap-2 flex-1">
          {navItems.map((item) => {
            const isActive = url === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 p-3 rounded-xl transition-colors",
                  isActive
                    ? "text-foreground bg-secondary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50",
                )}
              >
                <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
