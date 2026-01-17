import { useEffect, useRef } from "react"
import { Loader2 } from "lucide-react"

interface LoadMoreTriggerProps {
  onTrigger: () => void
  isLoading: boolean
  hasMore: boolean
}

export function LoadMoreTrigger({ onTrigger, isLoading, hasMore }: LoadMoreTriggerProps) {
  const triggerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const trigger = triggerRef.current
    if (!trigger || !hasMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading) {
          onTrigger()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(trigger)
    return () => observer.disconnect()
  }, [onTrigger, isLoading, hasMore])

  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // All loaded
  if (!hasMore) {
    return (
      <div className="text-center py-8 text-sm text-muted-foreground">
        Все записи загружены
      </div>
    )
  }

  // Trigger element (invisible)
  return <div ref={triggerRef} className="h-px" />
}
