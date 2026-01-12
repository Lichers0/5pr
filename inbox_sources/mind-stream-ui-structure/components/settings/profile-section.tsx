"use client"

import { cn } from "@/lib/utils"
import { Crown, Sun, Moon, Monitor } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

export function ProfileSection() {
  const usedMinutes = 42
  const totalMinutes = 60
  const progress = (usedMinutes / totalMinutes) * 100

  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const themeOptions = [
    { value: "light", label: "Светлая", icon: Sun },
    { value: "dark", label: "Темная", icon: Moon },
    { value: "system", label: "Система", icon: Monitor },
  ]

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Профиль</h2>

      <div className="p-5 rounded-2xl bg-card space-y-4">
        {/* Subscription */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Crown className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground">Free Plan</p>
              <p className="text-xs text-muted-foreground">60 минут в месяц</p>
            </div>
          </div>
          <button className="text-sm text-primary font-medium hover:underline">Улучшить</button>
        </div>

        {/* Usage progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Использовано</span>
            <span className="text-foreground font-medium">
              {usedMinutes} / {totalMinutes} мин
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                progress > 80 ? "bg-destructive" : "bg-primary",
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">Обновится 1 января</p>
        </div>

        <div className="pt-4 border-t border-border space-y-3">
          <p className="text-sm text-muted-foreground">Тема оформления</p>
          <div className="flex gap-2">
            {themeOptions.map((option) => {
              const Icon = option.icon
              const isActive = mounted && theme === option.value
              return (
                <button
                  key={option.value}
                  onClick={() => setTheme(option.value)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{option.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
