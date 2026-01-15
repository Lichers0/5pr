import { useEffect, useRef, useState, useLayoutEffect } from "react"
import { cn } from "@/lib/utils"

interface TranscriptionDisplayProps {
  text: string
  className?: string
  maxLines?: number
}

interface Word {
  id: number
  text: string
  appearTime: number // timestamp when word should appear
}

export function TranscriptionDisplay({
  text,
  className,
  maxLines = 3
}: TranscriptionDisplayProps) {
  const [words, setWords] = useState<Word[]>([])
  const [visibleCount, setVisibleCount] = useState(0)
  const [hasOverflow, setHasOverflow] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const wordIdRef = useRef(0)

  // Track words
  useEffect(() => {
    const newWords = text.split(/\s+/).filter(Boolean)

    setWords((prevWords) => {
      const prevTexts = prevWords.map((w) => w.text)
      const result: Word[] = []
      const now = Date.now()

      newWords.forEach((wordText, index) => {
        if (index < prevTexts.length && prevTexts[index] === wordText) {
          // Existing word - keep it
          result.push(prevWords[index])
        } else if (index >= prevTexts.length) {
          // New word - add with staggered appear time
          const delay = (index - prevTexts.length) * 100 // 100ms between words
          result.push({
            id: wordIdRef.current++,
            text: wordText,
            appearTime: now + delay
          })
        } else {
          // Word changed - treat as new
          result.push({
            id: wordIdRef.current++,
            text: wordText,
            appearTime: now
          })
        }
      })

      return result
    })
  }, [text])

  // Animate words appearing one by one
  useEffect(() => {
    if (words.length === 0) {
      setVisibleCount(0)
      return
    }

    const now = Date.now()
    const nextWordIndex = words.findIndex((w) => w.appearTime > now)

    if (nextWordIndex === -1) {
      // All words should be visible
      setVisibleCount(words.length)
      return
    }

    // Show words up to current time
    setVisibleCount(nextWordIndex)

    // Schedule next word
    const nextWord = words[nextWordIndex]
    const delay = nextWord.appearTime - now

    const timer = setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 1, words.length))
    }, delay)

    return () => clearTimeout(timer)
  }, [words, visibleCount])

  // Check for overflow and scroll
  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    const hasScroll = container.scrollHeight > container.clientHeight
    setHasOverflow(hasScroll)

    if (hasScroll) {
      const lineHeight = 46
      const targetScroll = container.scrollHeight - container.clientHeight
      // Round to nearest line
      const roundedScroll = Math.ceil(targetScroll / lineHeight) * lineHeight

      container.scrollTo({
        top: roundedScroll,
        behavior: "smooth",
      })
    }
  }, [visibleCount])

  // Line height in pixels
  const lineHeight = 28 * 1.625 // ~45.5px
  const maxHeight = lineHeight * maxLines

  if (!text.trim()) {
    return (
      <div
        className={cn("text-muted-foreground text-center flex items-end justify-center", className)}
        style={{ height: maxHeight }}
      >
        <p className="text-lg">Начните говорить...</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "overflow-y-auto scrollbar-hide text-2xl font-medium leading-relaxed",
        hasOverflow && "transcription-container",
        className
      )}
      style={{ maxHeight }}
    >
      <p className="text-foreground text-left">
        {words.slice(0, visibleCount).map((word) => (
          <span
            key={word.id}
            className="inline-block mx-1 word-fade-in"
          >
            {word.text}
          </span>
        ))}
      </p>
    </div>
  )
}
