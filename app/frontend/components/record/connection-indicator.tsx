import { cn } from "@/lib/utils"

interface ConnectionIndicatorProps {
  isConnected: boolean
  className?: string
}

export function ConnectionIndicator({ isConnected, className }: ConnectionIndicatorProps) {
  return (
    <span
      className={cn(
        "inline-block w-2 h-2 rounded-full",
        isConnected ? "bg-green-500" : "bg-red-500",
        className
      )}
      aria-label={isConnected ? "Connected" : "Disconnected"}
    />
  )
}
