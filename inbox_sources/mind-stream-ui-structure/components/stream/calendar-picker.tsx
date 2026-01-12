"use client"

import { useState } from "react"
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CalendarPickerProps {
  onDateRangeSelect?: (start: Date | null, end: Date | null) => void
}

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

export function CalendarPicker({ onDateRangeSelect }: CalendarPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()

    // Get day of week for first day (0 = Sunday, we want Monday = 0)
    let startDayOfWeek = firstDay.getDay() - 1
    if (startDayOfWeek < 0) startDayOfWeek = 6

    const days: (Date | null)[] = []

    // Add empty cells for days before first of month
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null)
    }

    // Add days of month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }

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

  const isToday = (day: Date) => {
    return day.toDateString() === new Date().toDateString()
  }

  const handleApply = () => {
    onDateRangeSelect?.(startDate, endDate)
    setIsOpen(false)
  }

  const handleReset = () => {
    setStartDate(null)
    setEndDate(null)
    onDateRangeSelect?.(null, null)
  }

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  const days = getDaysInMonth(currentMonth)

  const CalendarContent = () => (
    <>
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
    </>
  )

  return (
    <>
      {/* Calendar FAB Button - mobile only */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "md:hidden fixed z-50",
          "left-4 bottom-20",
          "w-14 h-14 rounded-full",
          "bg-neutral-700 backdrop-blur-sm",
          "border border-neutral-600",
          "flex items-center justify-center",
          "text-neutral-300",
          "shadow-lg",
          "active:scale-95",
          "transition-all duration-200",
        )}
        aria-label="Выбрать период"
      >
        <Calendar className="w-6 h-6" />
      </button>

      {/* Desktop Trigger Button */}
      <CalendarPickerTrigger onClick={() => setIsOpen(true)} />

      {/* Mobile Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

          {/* Modal */}
          <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border rounded-t-3xl p-6 animate-in slide-in-from-bottom duration-300">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Выбрать период</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="rounded-full">
                <X className="w-5 h-5" />
              </Button>
            </div>

            <CalendarContent />
          </div>
        </div>
      )}

      {/* Desktop Dropdown */}
      {isOpen && (
        <div className="hidden md:block fixed inset-0 z-[100]">
          {/* Backdrop */}
          <div className="absolute inset-0" onClick={() => setIsOpen(false)} />

          {/* Dropdown positioned below button */}
          <div className="absolute top-20 right-4 lg:right-auto lg:left-[calc(50%+200px)] w-80 bg-card border border-border rounded-2xl p-5 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <CalendarContent />
          </div>
        </div>
      )}
    </>
  )
}

export function CalendarPickerTrigger({ onClick }: { onClick: () => void }) {
  return (
    null
  )
}
