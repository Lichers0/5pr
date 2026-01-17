import { useEffect, useState } from "react"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import { getGreeting, formatDateLabel } from "@/lib/date-utils"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
]

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]

interface StreamHeaderProps {
  onDateRangeSelect?: (startDate: Date | null, endDate: Date | null) => void
}

export function StreamHeader({ onDateRangeSelect }: StreamHeaderProps) {
  const [visible, setVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      setVisible(currentScrollY < lastScrollY || currentScrollY < 50)
      setLastScrollY(currentScrollY)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [lastScrollY])

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    let startDayOfWeek = firstDay.getDay() - 1
    if (startDayOfWeek < 0) startDayOfWeek = 6
    const days: (Date | null)[] = []
    for (let i = 0; i < startDayOfWeek; i++) days.push(null)
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i))
    return days
  }

  const handleDayClick = (day: Date) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day)
      setEndDate(null)
    } else {
      if (day < startDate) {
        setEndDate(startDate)
        setStartDate(day)
      } else {
        setEndDate(day)
      }
    }
  }

  const isInRange = (day: Date) => {
    if (!startDate || !endDate) return false
    return day > startDate && day < endDate
  }

  const isSelected = (day: Date) => {
    if (startDate && day.toDateString() === startDate.toDateString()) return true
    if (endDate && day.toDateString() === endDate.toDateString()) return true
    return false
  }

  const isToday = (day: Date) => day.toDateString() === new Date().toDateString()

  const handleApply = () => {
    onDateRangeSelect?.(startDate, endDate ?? startDate)
    setIsCalendarOpen(false)
  }

  const handleReset = () => {
    setStartDate(null)
    setEndDate(null)
    onDateRangeSelect?.(null, null)
  }

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))

  const days = getDaysInMonth(currentMonth)

  // Format button label when filter is active
  const getButtonLabel = () => {
    if (!startDate) return "Выбрать период"
    if (!endDate || startDate.toDateString() === endDate.toDateString()) {
      return formatDateLabel(startDate)
    }
    return `${formatDateLabel(startDate)} — ${formatDateLabel(endDate)}`
  }

  const hasActiveFilter = startDate !== null

  return (
    <header
      className={`
        sticky top-0 z-30 py-6
        bg-background/80 backdrop-blur-xl
        transition-transform duration-300
        ${visible ? "translate-y-0" : "-translate-y-full"}
      `}
    >
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{getGreeting()}</h1>
          <p className="text-muted-foreground mt-1">{formatDateLabel(new Date())}</p>
        </div>

        {/* Desktop Calendar Button */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setIsCalendarOpen(!isCalendarOpen)}
            className={cn(
              "flex items-center gap-2",
              "px-4 py-2.5 rounded-xl",
              "bg-secondary hover:bg-secondary/80",
              "border border-border",
              "text-secondary-foreground",
              "transition-colors duration-200",
              hasActiveFilter && "bg-primary/10 border-primary/30"
            )}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-sm font-medium">{getButtonLabel()}</span>
            {hasActiveFilter && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleReset()
                }}
                className="ml-1 p-0.5 rounded-full hover:bg-muted"
                aria-label="Сбросить фильтр"
              >
                ×
              </button>
            )}
          </button>

          {/* Dropdown Calendar */}
          {isCalendarOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsCalendarOpen(false)} />
              <div className="absolute top-full right-0 mt-2 w-80 bg-card border border-border rounded-2xl p-5 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-200">
                {/* Month Navigation */}
                <div className="flex items-center justify-between mb-4">
                  <Button variant="ghost" size="icon" onClick={prevMonth} className="rounded-full">
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <span className="font-medium">
                    {MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                  </span>
                  <Button variant="ghost" size="icon" onClick={nextMonth} className="rounded-full">
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>

                {/* Weekdays */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {WEEKDAYS.map((day) => (
                    <div key={day} className="text-center text-xs text-muted-foreground py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {days.map((day, i) => (
                    <div key={i} className="aspect-square">
                      {day && (
                        <button
                          onClick={() => handleDayClick(day)}
                          className={cn(
                            "w-full h-full rounded-full flex items-center justify-center text-sm transition-colors",
                            isSelected(day) && "bg-primary text-primary-foreground",
                            isInRange(day) && "bg-primary/20",
                            isToday(day) && !isSelected(day) && "border border-primary text-primary",
                            !isSelected(day) && !isInRange(day) && "hover:bg-muted",
                          )}
                        >
                          {day.getDate()}
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Selected Range Info */}
                {(startDate || endDate) && (
                  <div className="mt-4 p-3 bg-muted rounded-xl text-sm text-center">
                    {startDate && !endDate && <span>С {startDate.toLocaleDateString("ru-RU")}</span>}
                    {startDate && endDate && (
                      <span>
                        {startDate.toLocaleDateString("ru-RU")} — {endDate.toLocaleDateString("ru-RU")}
                      </span>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 mt-6">
                  <Button variant="outline" className="flex-1 rounded-xl bg-transparent" onClick={handleReset}>
                    Сбросить
                  </Button>
                  <Button className="flex-1 rounded-xl" onClick={handleApply} disabled={!startDate}>
                    Применить
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
