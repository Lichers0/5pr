import { cn } from "@/lib/utils"
import { X } from "lucide-react"

export function EntryControls() {
  const handleBack = () => {
    window.history.back()
  }

  return (
    <>
      {/* Mobile close button */}
      <div className="fixed bottom-20 left-4 z-50 md:hidden">
        <button
          onClick={handleBack}
          className={cn(
            "w-14 h-14 rounded-full",
            "bg-neutral-700 border border-neutral-600",
            "flex items-center justify-center",
            "text-neutral-300",
            "backdrop-blur-xl",
            "hover:bg-neutral-600 active:scale-95",
            "transition-all duration-200",
          )}
          aria-label="Закрыть"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Desktop/Tablet close button - positioned symmetrically to play button */}
      <div
        className="hidden md:block fixed bottom-8 z-50"
        style={{
          left: "max(2rem, calc(50% - 420px))",
        }}
      >
        <button
          onClick={handleBack}
          className={cn(
            "w-18 h-18 rounded-full",
            "bg-neutral-700 border border-neutral-600",
            "flex items-center justify-center",
            "text-neutral-300",
            "backdrop-blur-xl",
            "shadow-xl",
            "hover:bg-neutral-600 hover:scale-105 active:scale-95",
            "transition-all duration-200",
          )}
          aria-label="Закрыть"
        >
          <X className="w-8 h-8" />
        </button>
      </div>
    </>
  )
}

// For backward compatibility
export const EntryMobileControls = EntryControls
