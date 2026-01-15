import type React from "react"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { ArrowUp } from "lucide-react"
import { useVoiceRecording } from "@/lib/voice-recording-context"

interface SearchInputProps {
  onSearch: (query: string) => void
  isSearching: boolean
}

export function SearchInput({ onSearch, isSearching }: SearchInputProps) {
  const [value, setValue] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Get voice recording state from context
  const { isConnected, transcribedText, clearTranscribedText } = useVoiceRecording()

  // Append transcribed text to input when it changes
  useEffect(() => {
    if (transcribedText) {
      setValue((prev) => (prev ? `${prev} ${transcribedText}` : transcribedText))
      clearTranscribedText()
    }
  }, [transcribedText, clearTranscribedText])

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
      const lineHeight = 24
      const maxHeight = lineHeight * 4 + 28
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
    <form onSubmit={handleSubmit}>
      {/* Single container with rounded corners */}
      <div className="bg-secondary rounded-2xl px-4 py-3">
        {/* Textarea without outline */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Reply..."
          disabled={isSearching}
          rows={1}
          className={cn(
            "w-full bg-transparent text-foreground placeholder:text-muted-foreground",
            "outline-none border-none ring-0 focus:outline-none focus:border-none focus:ring-0",
            "disabled:opacity-50",
            "resize-none overflow-y-auto",
            "leading-6",
          )}
          style={{ maxHeight: `${24 * 4 + 28}px` }}
        />

        {/* Bottom row inside container: status dot ... submit button */}
        <div className="flex items-center justify-between mt-2">
          {/* Connection status dot */}
          <span
            className={cn(
              "w-2 h-2 rounded-full",
              isConnected ? "bg-green-500" : "bg-red-500",
            )}
            title={isConnected ? "Подключено" : "Нет соединения"}
          />

          {/* Submit button */}
          <button
            type="submit"
            disabled={!value.trim() || isSearching}
            className={cn(
              "p-2 rounded-lg",
              "bg-[#c75d42] text-white",
              "hover:bg-[#b54d35] transition-colors",
              "disabled:opacity-30 disabled:cursor-not-allowed",
            )}
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        </div>
      </div>
    </form>
  )
}
