import { cn } from "@/lib/utils"
import { Mic, Send, AlertTriangle, Loader2 } from "lucide-react"
import type { ProcessingStatus } from "@/lib/voice-recording-context"

interface StatusIndicatorProps {
  status: ProcessingStatus
  className?: string
}

const statusConfig = {
  idle: {
    icon: Mic,
    color: "text-muted-foreground",
    label: "Готов",
    animate: false,
  },
  listening: {
    icon: Mic,
    color: "text-green-500",
    label: "Слушаю",
    animate: true,
  },
  processing: {
    icon: Send,
    color: "text-primary",
    label: "Обработка",
    animate: true,
  },
  error: {
    icon: AlertTriangle,
    color: "text-destructive",
    label: "Ошибка",
    animate: false,
  },
}

export function StatusIndicator({ status, className }: StatusIndicatorProps) {
  const config = statusConfig[status]
  const Icon = config.icon

  return (
    <div className={cn("flex items-center", className)} title={config.label}>
      {status === "processing" ? (
        <Loader2 className={cn("w-4 h-4", config.color, "animate-spin")} />
      ) : (
        <Icon
          className={cn(
            "w-4 h-4 transition-all duration-300",
            config.color,
            config.animate && "animate-pulse"
          )}
        />
      )}
    </div>
  )
}
