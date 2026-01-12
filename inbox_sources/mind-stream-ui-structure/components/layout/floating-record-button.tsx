"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Mic, Check } from "lucide-react"
import { cn } from "@/lib/utils"

export function FloatingRecordButton() {
  const pathname = usePathname()
  const isSearchPage = pathname === "/search"
  const isSettingsPage = pathname === "/settings"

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
        aria-label="Голосовой поиск"
      >
        <Mic className="w-8 h-8" />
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
