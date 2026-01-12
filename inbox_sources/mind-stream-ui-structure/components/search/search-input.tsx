"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Search } from "lucide-react"

interface SearchInputProps {
  onSearch: (query: string) => void
  isSearching: boolean
}

export function SearchInput({ onSearch, isSearching }: SearchInputProps) {
  const [value, setValue] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value.trim() && !isSearching) {
      onSearch(value)
      setValue("")
    }
  }

  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = "auto"
      const lineHeight = 24 // approximate line height
      const maxHeight = lineHeight * 4 + 28 // 4 lines + padding
      textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`
    }
  }, [value])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative flex items-center">
        <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Задайте вопрос своим записям..."
          disabled={isSearching}
          rows={1}
          className={cn(
            "w-full pl-12 pr-14 py-3.5 rounded-2xl",
            "md:mr-24 lg:mr-0",
            "bg-secondary text-foreground placeholder:text-muted-foreground",
            "focus:outline-none focus:ring-2 focus:ring-ring",
            "disabled:opacity-50",
            "resize-none overflow-y-auto",
            "leading-6",
          )}
          style={{ maxHeight: `${24 * 4 + 28}px` }}
        />
      </div>
    </form>
  )
}
