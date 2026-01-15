import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface TranscriptionDisplayProps {
  text: string
  className?: string
}

interface Word {
  id: number
  text: string
  isNew: boolean
}

export function TranscriptionDisplay({ text, className }: TranscriptionDisplayProps) {
  const [words, setWords] = useState<Word[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const wordIdRef = useRef(0)

  // Track words and animate new ones
  useEffect(() => {
    const newWords = text.split(/\s+/).filter(Boolean)

    setWords((prevWords) => {
      const prevTexts = prevWords.map((w) => w.text)
      const result: Word[] = []

      newWords.forEach((wordText, index) => {
        if (index < prevTexts.length && prevTexts[index] === wordText) {
          // Existing word - keep it, mark as not new
          result.push({ ...prevWords[index], isNew: false })
        } else if (index >= prevTexts.length) {
          // New word - add with isNew flag
          result.push({ id: wordIdRef.current++, text: wordText, isNew: true })
        } else {
          // Word changed - treat as new
          result.push({ id: wordIdRef.current++, text: wordText, isNew: true })
        }
      })

      return result
    })
  }, [text])

  // Mark words as not new after animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setWords((prev) => prev.map((w) => ({ ...w, isNew: false })))
    }, 300)
    return () => clearTimeout(timer)
  }, [words.length])

  // Auto-scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [words])

  if (!text.trim()) {
    return (
      <div className={cn("text-muted-foreground text-center", className)}>
        <p className="text-lg">Начните говорить...</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "overflow-hidden text-2xl font-medium leading-relaxed",
        className
      )}
    >
      <p className="text-foreground">
        {words.map((word) => (
          <span
            key={word.id}
            className={cn(
              "inline-block mr-2 transition-opacity duration-300",
              word.isNew ? "animate-fade-in" : "opacity-100"
            )}
          >
            {word.text}
          </span>
        ))}
      </p>
    </div>
  )
}
