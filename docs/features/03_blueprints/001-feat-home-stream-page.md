# Blueprint: 001-feat-home-stream-page

> Based on spec: [001-feat-home-stream-page.md](../02_specs/001-feat-home-stream-page.md)

## Execute Config

- Agent: claude
- Model: opus
- Parallel: 1

## Overview

| Task | File | Action | Group |
|------|------|--------|-------|
| 1 | package.json | edit | setup |
| 2 | app/frontend/entrypoints/application.css | edit | setup |
| 3 | app/frontend/lib/utils.ts | create | setup |
| 4 | app/frontend/types/entry.ts | create | types |
| 5 | app/frontend/lib/mock-data.ts | create | lib |
| 6 | app/frontend/lib/playback-context.tsx | create | lib |
| 7 | app/frontend/components/ui/button.tsx | create | ui |
| 8 | app/frontend/components/ui/card.tsx | create | ui |
| 9 | app/frontend/components/ui/popover.tsx | create | ui |
| 10 | app/frontend/components/ui/scroll-area.tsx | create | ui |
| 11 | app/frontend/components/ui/calendar.tsx | create | ui |
| 12 | app/frontend/components/layout/app-shell.tsx | create | layout |
| 13 | app/frontend/components/layout/bottom-nav.tsx | create | layout |
| 14 | app/frontend/components/layout/floating-record-button.tsx | create | layout |
| 15 | app/frontend/components/features/stream/entry-card.tsx | create | stream |
| 16 | app/frontend/components/features/stream/stream-header.tsx | create | stream |
| 17 | app/frontend/components/features/stream/entry-timeline.tsx | create | stream |
| 18 | app/frontend/components/features/stream/calendar-picker.tsx | create | stream |
| 19 | app/controllers/home_controller.rb | create | backend |
| 20 | config/routes.rb | edit | backend |
| 21 | app/frontend/pages/home/index.tsx | create | page |
| 22 | app/frontend/entrypoints/inertia.tsx | edit | page |

---

## Tasks

### [Group: Setup]

#### Task 1: package.json

```yaml
task: 1
file: package.json
group: setup
action: edit
changes:
  - anchor: '"typescript": "^5.9.3"'
    position: before
    content: |
      "@radix-ui/react-popover": "^1.1.14",
          "@radix-ui/react-scroll-area": "^1.3.4",
          "@radix-ui/react-slot": "^1.2.3",
          "class-variance-authority": "^0.7.1",
          "clsx": "^2.1.1",
          "lucide-react": "^0.511.2",
          "react-day-picker": "^9.7.2",
          "tailwind-merge": "^3.3.1",
          "tw-animate-css": "^1.3.4",
```

#### Task 2: app/frontend/entrypoints/application.css

```yaml
task: 2
file: app/frontend/entrypoints/application.css
group: setup
action: edit
changes:
  - anchor: "@import 'tailwindcss';"
    position: after
    content: |
      @import 'tw-animate-css';

      @custom-variant dark (&:is(.dark *));

      :root {
        --background: oklch(1 0 0);
        --foreground: oklch(0.145 0 0);
        --card: oklch(1 0 0);
        --card-foreground: oklch(0.145 0 0);
        --popover: oklch(1 0 0);
        --popover-foreground: oklch(0.145 0 0);
        --primary: oklch(0.205 0 0);
        --primary-foreground: oklch(0.985 0 0);
        --secondary: oklch(0.97 0 0);
        --secondary-foreground: oklch(0.205 0 0);
        --muted: oklch(0.97 0 0);
        --muted-foreground: oklch(0.556 0 0);
        --accent: oklch(0.97 0 0);
        --accent-foreground: oklch(0.205 0 0);
        --destructive: oklch(0.577 0.245 27.325);
        --destructive-foreground: oklch(0.577 0.245 27.325);
        --border: oklch(0.922 0 0);
        --input: oklch(0.922 0 0);
        --ring: oklch(0.708 0 0);
        --chart-1: oklch(0.646 0.222 41.116);
        --chart-2: oklch(0.6 0.118 184.704);
        --chart-3: oklch(0.398 0.07 227.392);
        --chart-4: oklch(0.828 0.189 84.429);
        --chart-5: oklch(0.769 0.188 70.08);
        --radius: 0.625rem;
        --sidebar: oklch(0.985 0 0);
        --sidebar-foreground: oklch(0.145 0 0);
        --sidebar-primary: oklch(0.205 0 0);
        --sidebar-primary-foreground: oklch(0.985 0 0);
        --sidebar-accent: oklch(0.97 0 0);
        --sidebar-accent-foreground: oklch(0.205 0 0);
        --sidebar-border: oklch(0.922 0 0);
        --sidebar-ring: oklch(0.708 0 0);
        --mood-positive: oklch(0.7 0.15 140);
        --mood-neutral: oklch(0.7 0.1 60);
        --mood-negative: oklch(0.6 0.2 25);
      }

      .dark {
        --background: oklch(0.145 0 0);
        --foreground: oklch(0.985 0 0);
        --card: oklch(0.145 0 0);
        --card-foreground: oklch(0.985 0 0);
        --popover: oklch(0.145 0 0);
        --popover-foreground: oklch(0.985 0 0);
        --primary: oklch(0.985 0 0);
        --primary-foreground: oklch(0.205 0 0);
        --secondary: oklch(0.269 0 0);
        --secondary-foreground: oklch(0.985 0 0);
        --muted: oklch(0.269 0 0);
        --muted-foreground: oklch(0.708 0 0);
        --accent: oklch(0.269 0 0);
        --accent-foreground: oklch(0.985 0 0);
        --destructive: oklch(0.396 0.141 25.723);
        --destructive-foreground: oklch(0.637 0.237 25.331);
        --border: oklch(0.269 0 0);
        --input: oklch(0.269 0 0);
        --ring: oklch(0.439 0 0);
        --chart-1: oklch(0.488 0.243 264.376);
        --chart-2: oklch(0.696 0.17 162.48);
        --chart-3: oklch(0.769 0.188 70.08);
        --chart-4: oklch(0.627 0.265 303.9);
        --chart-5: oklch(0.645 0.246 16.439);
        --sidebar: oklch(0.205 0 0);
        --sidebar-foreground: oklch(0.985 0 0);
        --sidebar-primary: oklch(0.488 0.243 264.376);
        --sidebar-primary-foreground: oklch(0.985 0 0);
        --sidebar-accent: oklch(0.269 0 0);
        --sidebar-accent-foreground: oklch(0.985 0 0);
        --sidebar-border: oklch(0.269 0 0);
        --sidebar-ring: oklch(0.439 0 0);
        --mood-positive: oklch(0.65 0.15 140);
        --mood-neutral: oklch(0.65 0.1 60);
        --mood-negative: oklch(0.55 0.2 25);
      }

      @theme inline {
        --font-sans: 'Inter', 'Inter Fallback', system-ui, sans-serif;
        --font-mono: 'JetBrains Mono', 'JetBrains Mono Fallback', monospace;
        --color-background: var(--background);
        --color-foreground: var(--foreground);
        --color-card: var(--card);
        --color-card-foreground: var(--card-foreground);
        --color-popover: var(--popover);
        --color-popover-foreground: var(--popover-foreground);
        --color-primary: var(--primary);
        --color-primary-foreground: var(--primary-foreground);
        --color-secondary: var(--secondary);
        --color-secondary-foreground: var(--secondary-foreground);
        --color-muted: var(--muted);
        --color-muted-foreground: var(--muted-foreground);
        --color-accent: var(--accent);
        --color-accent-foreground: var(--accent-foreground);
        --color-destructive: var(--destructive);
        --color-destructive-foreground: var(--destructive-foreground);
        --color-border: var(--border);
        --color-input: var(--input);
        --color-ring: var(--ring);
        --color-chart-1: var(--chart-1);
        --color-chart-2: var(--chart-2);
        --color-chart-3: var(--chart-3);
        --color-chart-4: var(--chart-4);
        --color-chart-5: var(--chart-5);
        --radius-sm: calc(var(--radius) - 4px);
        --radius-md: calc(var(--radius) - 2px);
        --radius-lg: var(--radius);
        --radius-xl: calc(var(--radius) + 4px);
        --color-sidebar: var(--sidebar);
        --color-sidebar-foreground: var(--sidebar-foreground);
        --color-sidebar-primary: var(--sidebar-primary);
        --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
        --color-sidebar-accent: var(--sidebar-accent);
        --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
        --color-sidebar-border: var(--sidebar-border);
        --color-sidebar-ring: var(--sidebar-ring);
        --color-mood-positive: var(--mood-positive);
        --color-mood-neutral: var(--mood-neutral);
        --color-mood-negative: var(--mood-negative);
      }

      @layer base {
        * {
          @apply border-border outline-ring/50;
        }
        body {
          @apply bg-background text-foreground;
        }
      }
```

#### Task 3: app/frontend/lib/utils.ts

```yaml
task: 3
file: app/frontend/lib/utils.ts
group: setup
action: create
```

```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

---

### [Group: Types]

#### Task 4: app/frontend/types/entry.ts

```yaml
task: 4
file: app/frontend/types/entry.ts
group: types
action: create
```

```typescript
export type Mood = "positive" | "neutral" | "negative"

export interface Entry {
  id: string
  title: string
  preview: string
  fullText: string
  structuredText: string[]
  rawText: string
  audioUrl?: string
  duration: number
  createdAt: Date
  tags: string[]
  mood: Mood
  summary: string
}
```

---

### [Group: Lib]

#### Task 5: app/frontend/lib/mock-data.ts

```yaml
task: 5
file: app/frontend/lib/mock-data.ts
group: lib
action: create
```

```typescript
import type { Entry } from "@/types/entry"

export const mockEntries: Entry[] = [
  {
    id: "1",
    title: "Idea for new project",
    preview:
      "Today in the shower I had a thought about how to improve the voice notes recording process. The main thing is to minimize the number of steps...",
    fullText:
      "Today in the shower I had a thought about how to improve the voice notes recording process. The main thing is to minimize the number of steps between thought and its capture.\n\nThe interface needs to be as simple as possible, without unnecessary buttons and settings. One button - and you're already recording.\n\nIt's also important to add AI processing so that the raw stream of consciousness turns into structured text.",
    structuredText: [
      "Problem: too many steps to record a thought",
      "Solution: minimalist interface",
      "Feature: AI processing for structuring",
    ],
    rawText:
      "uh today in the shower I had a thought about how to improve the voice notes recording process well the main thing is to minimize the number of steps between thought and its capture the interface needs to be as simple as possible without unnecessary buttons and settings one button and you're already recording it's also important to add AI processing so that the raw stream of consciousness turns into structured text",
    duration: 47,
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
    tags: ["Product", "Ideas"],
    mood: "positive",
    summary: "Concept of a minimalist voice journal with AI processing for quick thought capture.",
  },
  {
    id: "2",
    title: "Conversation with psychologist",
    preview:
      "After the session I feel a bit lighter. We discussed anxiety and how it manifests in everyday situations...",
    fullText:
      "After the session I feel a bit lighter. We discussed anxiety and how it manifests in everyday situations.\n\nImportant insight: I often catastrophize - assuming the worst scenario before anything happens.\n\nNeed to practice the technique 'what if everything turns out well?' instead of 'what if everything goes wrong?'",
    structuredText: [
      "Topic: working with anxiety",
      "Insight: tendency to catastrophize",
      "Practice: reframe negative expectations",
    ],
    rawText:
      "after the session I feel a bit lighter we discussed anxiety and how it manifests in everyday situations important insight I often catastrophize assuming the worst scenario before anything happens need to practice the technique what if everything turns out well instead of what if everything goes wrong",
    duration: 82,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    tags: ["Health", "Psychology"],
    mood: "neutral",
    summary: "Reflection after therapy session about working with anxiety and catastrophizing.",
  },
  {
    id: "3",
    title: "Vacation plans",
    preview:
      "Thinking of going to Georgia at the end of the month. Want mountains, wine and khinkali. Need to book accommodation in Tbilisi...",
    fullText:
      "Thinking of going to Georgia at the end of the month. Want mountains, wine and khinkali.\n\nNeed to book accommodation in Tbilisi for the first 3 days, then rent a car and go to Kakheti.\n\nMust visit Sighnaghi - they say the view of the valley is incredible.",
    structuredText: ["Destination: Georgia", "Plan: Tbilisi (3 days) -> Kakheti (car)", "Must-see: Sighnaghi"],
    rawText:
      "thinking of going to georgia at the end of the month want mountains wine and khinkali need to book accommodation in tbilisi for the first three days then rent a car and go to kakheti must visit sighnaghi they say the view of the valley is incredible",
    duration: 35,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26),
    tags: ["Travel"],
    mood: "positive",
    summary: "Planning a trip to Georgia: Tbilisi, Kakheti wineries and the city of love Sighnaghi.",
  },
  {
    id: "4",
    title: "Work conflict",
    preview:
      "Unpleasant conversation with manager today. He doesn't understand why the task is taking longer than expected...",
    fullText:
      "Unpleasant conversation with manager today. He doesn't understand why the task is taking longer than expected.\n\nThe problem is that the initial estimate was too optimistic, and I didn't insist on revising it.\n\nNeed to learn to communicate risks better and not be afraid to say 'this will take longer'.",
    structuredText: [
      "Situation: conflict over deadlines",
      "Cause: optimistic estimate without adjustment",
      "Lesson: communicate risks earlier",
    ],
    rawText:
      "unpleasant conversation with manager today he doesn't understand why the task is taking longer than expected the problem is that the initial estimate was too optimistic and I didn't insist on revising it need to learn to communicate risks better and not be afraid to say this will take longer",
    duration: 54,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
    tags: ["Work"],
    mood: "negative",
    summary: "Reflection on work conflict and the need to better manage expectations.",
  },
]

export function getEntryById(id: string): Entry | undefined {
  return mockEntries.find((entry) => entry.id === id)
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 6) return "Good night"
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
  })
}

export function getRelativeTimeGroup(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return "Today"
  if (days === 1) return "Yesterday"
  if (days < 7) return "This week"
  return "Earlier"
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, "0")}`
}
```

#### Task 6: app/frontend/lib/playback-context.tsx

```yaml
task: 6
file: app/frontend/lib/playback-context.tsx
group: lib
action: create
```

```tsx
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"

interface PlaybackContextType {
  isPlaying: boolean
  setIsPlaying: (playing: boolean) => void
  togglePlay: () => void
  progress: number
  setProgress: (progress: number) => void
  duration: number
  setDuration: (duration: number) => void
}

const PlaybackContext = createContext<PlaybackContextType | null>(null)

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(120)

  const togglePlay = useCallback(() => setIsPlaying((prev) => !prev), [])

  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false)
          return 0
        }
        return prev + 100 / duration
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isPlaying, duration])

  return (
    <PlaybackContext.Provider
      value={{ isPlaying, setIsPlaying, togglePlay, progress, setProgress, duration, setDuration }}
    >
      {children}
    </PlaybackContext.Provider>
  )
}

export function usePlayback() {
  const context = useContext(PlaybackContext)
  if (!context) {
    return {
      isPlaying: false,
      setIsPlaying: () => {},
      togglePlay: () => {},
      progress: 0,
      setProgress: () => {},
      duration: 120,
      setDuration: () => {},
    }
  }
  return context
}
```

---

### [Group: UI]

#### Task 7: app/frontend/components/ui/button.tsx

```yaml
task: 7
file: app/frontend/components/ui/button.tsx
group: ui
action: create
```

```tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
```

#### Task 8: app/frontend/components/ui/card.tsx

```yaml
task: 8
file: app/frontend/components/ui/card.tsx
group: ui
action: create
```

```tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn("bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm", className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-title" className={cn("leading-none font-semibold", className)} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("text-muted-foreground text-sm", className)} {...props} />
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-6", className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center px-6 [.border-t]:pt-6", className)} {...props} />
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent }
```

#### Task 9: app/frontend/components/ui/popover.tsx

```yaml
task: 9
file: app/frontend/components/ui/popover.tsx
group: ui
action: create
```

```tsx
import * as React from "react"
import * as PopoverPrimitive from "@radix-ui/react-popover"

import { cn } from "@/lib/utils"

function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function PopoverAnchor({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor }
```

#### Task 10: app/frontend/components/ui/scroll-area.tsx

```yaml
task: 10
file: app/frontend/components/ui/scroll-area.tsx
group: ui
action: create
```

```tsx
import * as React from "react"
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"

import { cn } from "@/lib/utils"

function ScrollArea({ className, children, ...props }: React.ComponentProps<typeof ScrollAreaPrimitive.Root>) {
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" className={cn("relative", className)} {...props}>
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className="focus-visible:ring-ring/50 size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none",
        orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb data-slot="scroll-area-thumb" className="bg-border relative flex-1 rounded-full" />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
```

#### Task 11: app/frontend/components/ui/calendar.tsx

```yaml
task: 11
file: app/frontend/components/ui/calendar.tsx
group: ui
action: create
```

```tsx
import * as React from "react"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { DayButton, DayPicker, getDefaultClassNames } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "bg-background group/calendar p-3 [--cell-size:--spacing(8)] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString("default", { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn("flex gap-4 flex-col md:flex-row relative", defaultClassNames.months),
        month: cn("flex flex-col w-full gap-4", defaultClassNames.month),
        nav: cn("flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between", defaultClassNames.nav),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:opacity-50 p-0 select-none",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:opacity-50 p-0 select-none",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex items-center justify-center h-(--cell-size) w-full px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "w-full flex items-center text-sm font-medium justify-center h-(--cell-size) gap-1.5",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative has-focus:border-ring border border-input shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] rounded-md",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn("absolute bg-popover inset-0 opacity-0", defaultClassNames.dropdown),
        caption_label: cn(
          "select-none font-medium",
          captionLayout === "label"
            ? "text-sm"
            : "rounded-md pl-2 pr-1 flex items-center gap-1 text-sm h-8 [&>svg]:text-muted-foreground [&>svg]:size-3.5",
          defaultClassNames.caption_label
        ),
        table: "w-full border-collapse",
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn("text-muted-foreground rounded-md flex-1 font-normal text-[0.8rem] select-none", defaultClassNames.weekday),
        week: cn("flex w-full mt-2", defaultClassNames.week),
        week_number_header: cn("select-none w-(--cell-size)", defaultClassNames.week_number_header),
        week_number: cn("text-[0.8rem] select-none text-muted-foreground", defaultClassNames.week_number),
        day: cn(
          "relative w-full h-full p-0 text-center [&:first-child[data-selected=true]_button]:rounded-l-md [&:last-child[data-selected=true]_button]:rounded-r-md group/day aspect-square select-none",
          defaultClassNames.day
        ),
        range_start: cn("rounded-l-md bg-accent", defaultClassNames.range_start),
        range_middle: cn("rounded-none", defaultClassNames.range_middle),
        range_end: cn("rounded-r-md bg-accent", defaultClassNames.range_end),
        today: cn("bg-accent text-accent-foreground rounded-md data-[selected=true]:rounded-none", defaultClassNames.today),
        outside: cn("text-muted-foreground aria-selected:text-muted-foreground", defaultClassNames.outside),
        disabled: cn("text-muted-foreground opacity-50", defaultClassNames.disabled),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return <ChevronLeftIcon className={cn("size-4", className)} {...props} />
          }

          if (orientation === "right") {
            return <ChevronRightIcon className={cn("size-4", className)} {...props} />
          }

          return <ChevronDownIcon className={cn("size-4", className)} {...props} />
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">{children}</div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({ className, day, modifiers, ...props }: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle}
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-ring/50 dark:hover:text-accent-foreground flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-[3px] data-[range-end=true]:rounded-md data-[range-end=true]:rounded-r-md data-[range-middle=true]:rounded-none data-[range-start=true]:rounded-md data-[range-start=true]:rounded-l-md [&>span]:text-xs [&>span]:opacity-70",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
```

---

### [Group: Layout]

#### Task 12: app/frontend/components/layout/app-shell.tsx

```yaml
task: 12
file: app/frontend/components/layout/app-shell.tsx
group: layout
action: create
```

```tsx
import type React from "react"
import { usePage } from "@inertiajs/react"
import { BottomNav } from "./bottom-nav"
import { FloatingRecordButton } from "./floating-record-button"
import { PlaybackProvider } from "@/lib/playback-context"

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const { url } = usePage()
  const isRecording = url === "/record"
  const isEntryPage = url.startsWith("/entry/")

  return (
    <PlaybackProvider>
      <div className="min-h-dvh flex flex-col bg-background">
        <main className="flex-1 pb-20 md:pb-0 md:pl-20">{children}</main>

        {!isRecording && (
          <>
            <BottomNav />
            {!isEntryPage && <FloatingRecordButton />}
          </>
        )}
      </div>
    </PlaybackProvider>
  )
}
```

#### Task 13: app/frontend/components/layout/bottom-nav.tsx

```yaml
task: 13
file: app/frontend/components/layout/bottom-nav.tsx
group: layout
action: create
```

```tsx
import { Link, usePage } from "@inertiajs/react"
import { cn } from "@/lib/utils"
import { Layers, Search, User, Play, Square, Mic, Check } from "lucide-react"
import { usePlayback } from "@/lib/playback-context"

const navItems = [
  { href: "/", icon: Layers, label: "Stream" },
  { href: "/search", icon: Search, label: "Search" },
  { href: "/settings", icon: User, label: "Profile" },
]

function WaveIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M2 12h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V8a2 2 0 0 1 2-2h2" />
    </svg>
  )
}

export function BottomNav() {
  const { url } = usePage()
  const isEntryPage = url.startsWith("/entry/")
  const isSearchPage = url === "/search"
  const isSettingsPage = url === "/settings"
  const { isPlaying, togglePlay } = usePlayback()

  return (
    <>
      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
        <div className="bg-background/80 backdrop-blur-xl border-t border-border/50">
          <div className="flex items-center justify-around h-16 px-4">
            {navItems.map((item) => {
              const isActive = url === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-1 p-2 rounded-xl transition-colors",
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </Link>
              )
            })}

            {isEntryPage ? (
              <button
                onClick={togglePlay}
                className={cn(
                  "-mt-14",
                  "w-18 h-18 rounded-full",
                  "bg-primary text-primary-foreground",
                  "border-foreground border",
                  "flex items-center justify-center",
                  "shadow-xl shadow-primary/30",
                  "ring-4 ring-primary/20",
                  "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
                  "active:scale-95",
                  "transition-all duration-200"
                )}
                aria-label={isPlaying ? "Stop" : "Play"}
              >
                {isPlaying ? <Square className="w-7 h-7 fill-current" /> : <Play className="w-8 h-8 ml-1 fill-current" />}
              </button>
            ) : isSearchPage ? (
              <button
                className={cn(
                  "-mt-14",
                  "w-18 h-18 rounded-full",
                  "bg-primary text-primary-foreground",
                  "border-foreground border",
                  "flex items-center justify-center",
                  "shadow-xl shadow-primary/30",
                  "ring-4 ring-primary/20",
                  "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
                  "active:scale-95",
                  "transition-all duration-200"
                )}
                aria-label="Voice search"
              >
                <Mic className="w-8 h-8" />
              </button>
            ) : isSettingsPage ? (
              <button
                className={cn(
                  "-mt-14",
                  "w-18 h-18 rounded-full",
                  "bg-primary text-primary-foreground",
                  "border-foreground border",
                  "flex items-center justify-center",
                  "shadow-xl shadow-primary/30",
                  "ring-4 ring-primary/20",
                  "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
                  "active:scale-95",
                  "transition-all duration-200"
                )}
                aria-label="Save settings"
              >
                <Check className="w-8 h-8" strokeWidth={3} />
              </button>
            ) : (
              <Link
                href="/record"
                className={cn(
                  "-mt-14",
                  "w-18 h-18 rounded-full",
                  "bg-primary text-primary-foreground",
                  "border-foreground border",
                  "flex items-center justify-center",
                  "shadow-xl shadow-primary/30",
                  "ring-4 ring-primary/20",
                  "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
                  "active:scale-95",
                  "transition-all duration-200"
                )}
                aria-label="Record thought"
              >
                <WaveIcon className="w-8 h-8" />
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Desktop Sidebar Nav */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 z-40 w-20 flex-col items-center py-8 bg-background border-r border-border/50">
        <div className="flex flex-col items-center gap-2 flex-1">
          {navItems.map((item) => {
            const isActive = url === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 p-3 rounded-xl transition-colors",
                  isActive ? "text-foreground bg-secondary" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
```

#### Task 14: app/frontend/components/layout/floating-record-button.tsx

```yaml
task: 14
file: app/frontend/components/layout/floating-record-button.tsx
group: layout
action: create
```

```tsx
import { Link, usePage } from "@inertiajs/react"
import { Mic, Check } from "lucide-react"
import { cn } from "@/lib/utils"

function WaveIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M2 12h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V8a2 2 0 0 1 2-2h2" />
    </svg>
  )
}

export function FloatingRecordButton() {
  const { url } = usePage()
  const isSearchPage = url === "/search"
  const isSettingsPage = url === "/settings"

  if (isSettingsPage) {
    return (
      <button
        className={cn(
          "hidden md:flex z-50",
          "fixed bottom-8",
          "w-18 h-18 rounded-full",
          "bg-primary text-primary-foreground",
          "border-foreground border",
          "items-center justify-center",
          "shadow-xl shadow-primary/30",
          "ring-4 ring-primary/20",
          "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
          "active:scale-95",
          "transition-all duration-200"
        )}
        style={{
          right: "max(2rem, calc(50% - 420px - 72px - 24px))",
        }}
        aria-label="Save settings"
      >
        <Check className="w-8 h-8" strokeWidth={3} />
      </button>
    )
  }

  if (isSearchPage) {
    return (
      <button
        className={cn(
          "hidden md:flex z-50",
          "fixed bottom-8",
          "w-18 h-18 rounded-full",
          "bg-primary text-primary-foreground",
          "border-foreground border",
          "items-center justify-center",
          "shadow-xl shadow-primary/30",
          "ring-4 ring-primary/20",
          "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
          "active:scale-95",
          "transition-all duration-200"
        )}
        style={{
          right: "max(2rem, calc(50% - 420px - 72px - 24px))",
        }}
        aria-label="Voice search"
      >
        <Mic className="w-8 h-8" />
      </button>
    )
  }

  return (
    <Link
      href="/record"
      className={cn(
        "hidden md:flex z-50",
        "fixed bottom-8",
        "w-18 h-18 rounded-full",
        "bg-primary text-primary-foreground",
        "border-foreground border",
        "items-center justify-center",
        "shadow-xl shadow-primary/30",
        "ring-4 ring-primary/20",
        "hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 hover:ring-primary/30",
        "active:scale-95",
        "transition-all duration-200"
      )}
      style={{
        right: "max(2rem, calc(50% - 420px - 72px - 24px))",
      }}
      aria-label="Record thought"
    >
      <WaveIcon className="w-8 h-8" />
    </Link>
  )
}
```

---

### [Group: Stream]

#### Task 15: app/frontend/components/features/stream/entry-card.tsx

```yaml
task: 15
file: app/frontend/components/features/stream/entry-card.tsx
group: stream
action: create
```

```tsx
import { Link } from "@inertiajs/react"
import type { Entry } from "@/types/entry"
import { formatTime } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

interface EntryCardProps {
  entry: Entry
  isProcessing?: boolean
}

export function EntryCard({ entry, isProcessing }: EntryCardProps) {
  const moodColors = {
    positive: "bg-mood-positive",
    neutral: "bg-mood-neutral",
    negative: "bg-mood-negative",
  }

  if (isProcessing) {
    return (
      <div className="p-5 rounded-2xl bg-card animate-pulse">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
          <span className="text-sm text-muted-foreground">Crystallizing thoughts...</span>
        </div>
        <div className="space-y-2">
          <div className="h-5 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-full" />
          <div className="h-4 bg-muted rounded w-2/3" />
        </div>
      </div>
    )
  }

  return (
    <Link href={`/entry/${entry.id}`} className="block group">
      <article className="p-5 rounded-2xl bg-card hover:bg-accent/50 transition-colors">
        <h3 className="font-medium text-foreground mb-2 group-hover:text-primary transition-colors">{entry.title}</h3>

        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">{entry.preview}</p>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{formatTime(entry.createdAt)}</span>

          <div className="flex items-center gap-2">
            {entry.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                {tag}
              </span>
            ))}
          </div>

          <div className={cn("w-2 h-2 rounded-full ml-auto", moodColors[entry.mood])} aria-label={`Mood: ${entry.mood}`} />
        </div>
      </article>
    </Link>
  )
}
```

#### Task 16: app/frontend/components/features/stream/stream-header.tsx

```yaml
task: 16
file: app/frontend/components/features/stream/stream-header.tsx
group: stream
action: create
```

```tsx
import { useEffect, useState } from "react"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import { getGreeting, formatDate } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export function StreamHeader() {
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

  const handleApply = () => setIsCalendarOpen(false)

  const handleReset = () => {
    setStartDate(null)
    setEndDate(null)
  }

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))

  const days = getDaysInMonth(currentMonth)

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
          <p className="text-muted-foreground mt-1">{formatDate(new Date())}</p>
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
              "text-muted-foreground",
              "transition-colors duration-200"
            )}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-sm font-medium">Select period</span>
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
                            !isSelected(day) && !isInRange(day) && "hover:bg-muted"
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
                    {startDate && !endDate && <span>From {startDate.toLocaleDateString("en-US")}</span>}
                    {startDate && endDate && (
                      <span>
                        {startDate.toLocaleDateString("en-US")} — {endDate.toLocaleDateString("en-US")}
                      </span>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 mt-6">
                  <Button variant="outline" className="flex-1 rounded-xl bg-transparent" onClick={handleReset}>
                    Reset
                  </Button>
                  <Button className="flex-1 rounded-xl" onClick={handleApply} disabled={!startDate}>
                    Apply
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
```

#### Task 17: app/frontend/components/features/stream/entry-timeline.tsx

```yaml
task: 17
file: app/frontend/components/features/stream/entry-timeline.tsx
group: stream
action: create
```

```tsx
import { mockEntries, getRelativeTimeGroup } from "@/lib/mock-data"
import { EntryCard } from "./entry-card"
import { StreamHeader } from "./stream-header"

export function EntryTimeline() {
  const groupedEntries = mockEntries.reduce(
    (groups, entry) => {
      const group = getRelativeTimeGroup(entry.createdAt)
      if (!groups[group]) groups[group] = []
      groups[group].push(entry)
      return groups
    },
    {} as Record<string, typeof mockEntries>
  )

  const groupOrder = ["Today", "Yesterday", "This week", "Earlier"]

  return (
    <div className="px-4 pb-8 space-y-8 max-w-[800px] mx-auto">
      <StreamHeader />
      {groupOrder.map((groupName) => {
        const entries = groupedEntries[groupName]
        if (!entries?.length) return null

        return (
          <section key={groupName}>
            <h2 className="text-sm font-medium text-muted-foreground mb-4 px-2">{groupName}</h2>
            <div className="space-y-3">
              {entries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
```

#### Task 18: app/frontend/components/features/stream/calendar-picker.tsx

```yaml
task: 18
file: app/frontend/components/features/stream/calendar-picker.tsx
group: stream
action: create
```

```tsx
import { useState } from "react"
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CalendarPickerProps {
  onDateRangeSelect?: (start: Date | null, end: Date | null) => void
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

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

    let startDayOfWeek = firstDay.getDay() - 1
    if (startDayOfWeek < 0) startDayOfWeek = 6

    const days: (Date | null)[] = []

    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null)
    }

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
                  !isSelected(day) && !isInRange(day) && "hover:bg-muted"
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
          {startDate && !endDate && <span>From {startDate.toLocaleDateString("en-US")}</span>}
          {startDate && endDate && (
            <span>
              {startDate.toLocaleDateString("en-US")} — {endDate.toLocaleDateString("en-US")}
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 mt-6">
        <Button variant="outline" className="flex-1 rounded-xl bg-transparent" onClick={handleReset}>
          Reset
        </Button>
        <Button className="flex-1 rounded-xl" onClick={handleApply} disabled={!startDate}>
          Apply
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
          "bg-secondary backdrop-blur-sm",
          "border border-border",
          "flex items-center justify-center",
          "text-muted-foreground",
          "shadow-lg",
          "active:scale-95",
          "transition-all duration-200"
        )}
        aria-label="Select period"
      >
        <Calendar className="w-6 h-6" />
      </button>

      {/* Mobile Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

          {/* Modal */}
          <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border rounded-t-3xl p-6 animate-in slide-in-from-bottom duration-300">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Select period</h2>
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
```

---

### [Group: Backend]

#### Task 19: app/controllers/home_controller.rb

```yaml
task: 19
file: app/controllers/home_controller.rb
group: backend
action: create
```

```ruby
# frozen_string_literal: true

class HomeController < InertiaController
  def index
    render inertia: "home/index", props: {
      entries: []
    }
  end
end
```

#### Task 20: config/routes.rb

```yaml
task: 20
file: config/routes.rb
group: backend
action: edit
changes:
  - anchor: "root 'inertia_example#index'"
    position: replace
    content: |
      root "home#index"
```

---

### [Group: Page]

#### Task 21: app/frontend/pages/home/index.tsx

```yaml
task: 21
file: app/frontend/pages/home/index.tsx
group: page
action: create
```

```tsx
import { Head } from "@inertiajs/react"
import { AppShell } from "@/components/layout/app-shell"
import { EntryTimeline } from "@/components/features/stream/entry-timeline"
import { CalendarPicker } from "@/components/features/stream/calendar-picker"

interface HomePageProps {
  entries: never[]
}

export default function HomePage(_props: HomePageProps) {
  return (
    <AppShell>
      <Head title="Stream" />
      <div className="min-h-dvh">
        <EntryTimeline />
        <CalendarPicker />
      </div>
    </AppShell>
  )
}
```

#### Task 22: app/frontend/entrypoints/inertia.tsx

```yaml
task: 22
file: app/frontend/entrypoints/inertia.tsx
group: page
action: edit
changes:
  - anchor: "const page = pages[`../pages/${name}.tsx`]"
    position: after
    content: |
          || pages[`../pages/${name}/index.tsx`]
```

---

## Verification

```yaml
commands:
  - npm install
  - make typecheck
  - make dev
```

Commands execute sequentially after ALL tasks complete.

**On success:**
```yaml
status: success
```

**On failure:**
```yaml
status: failed
command: "make typecheck"
error: |
  [error details here]
```
