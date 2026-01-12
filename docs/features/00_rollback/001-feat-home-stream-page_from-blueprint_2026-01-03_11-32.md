# Blueprint: 001-feat-home-stream-page

> На основе спецификации: [001-feat-home-stream-page](../02_specs/001-feat-home-stream-page.md)

## Обзор

| Трек | Название | Параллельно | Файлы |
|------|----------|-------------|-------|
| 01 | Инфраструктура | Нет | Makefile, package.json, vite.config.ts, application.css |
| 02 | Библиотечные файлы | Нет | utils.ts, mock-data.ts, playback-context.tsx |
| 03 | UI-компоненты | Нет | button.tsx, card.tsx |
| 04 | Компоненты лейаута | Да (с 05) | app-shell.tsx, bottom-nav.tsx, floating-record-button.tsx |
| 05 | Компоненты потока | Да (с 04) | entry-timeline.tsx, entry-card.tsx, stream-header.tsx, calendar-picker.tsx |
| 06 | Страница + Rails | Нет | home/index.tsx, home_controller.rb, routes.rb |

---

## Трек 01: Инфраструктура

### Цель
Настройка Makefile, npm-пакетов, Vite alias и CSS-переменных темы.

### Контекст
Затрагиваемые файлы:
- `Makefile` (создать)
- `package.json` (внедрить scripts + dependencies)
- `vite.config.ts` (внедрить alias)
- `app/frontend/entrypoints/application.css` (перезаписать)

### Действия

#### Действие 1.1: СОЗДАТЬ Makefile

```yaml
action: create
path: Makefile
```

```makefile
# Makefile

.PHONY: install dev build test lint typecheck clean

# Install dependencies (Ruby + Node)
install:
	bundle install
	npm install

# Start development server
dev:
	bin/dev

# Build for production
build:
	npm run build
	bundle exec rails assets:precompile

# Run tests
test:
	bundle exec rails test
	npm run test

# Run linters
lint:
	bundle exec rubocop
	npm run lint

# Type check TypeScript
typecheck:
	npm run typecheck

# Clean build artifacts
clean:
	rm -rf public/vite
	rm -rf node_modules/.vite
```

#### Действие 1.2: ВНЕДРИТЬ scripts в package.json

```yaml
action: inject
path: package.json
line_number: 22
anchor: '"check": "tsc -p tsconfig.app.json && tsc -p tsconfig.node.json"'
position: after
```

```json
,
    "dev": "vite",
    "build": "vite build",
    "lint": "echo 'ESLint not configured yet'",
    "typecheck": "tsc --noEmit",
    "test": "echo 'No tests configured yet'"
```

#### Действие 1.3: ВНЕДРИТЬ dependencies в package.json

```yaml
action: inject
path: package.json
line_number: 19
anchor: '"typescript": "^5.9.3"'
position: after
```

```json
,
    "clsx": "^2.1.1",
    "tailwind-merge": "^3.0.2",
    "class-variance-authority": "^0.7.1",
    "lucide-react": "^0.511.0",
    "date-fns": "^4.1.0",
    "tw-animate-css": "^1.2.9",
    "@radix-ui/react-slot": "^1.2.3",
    "@radix-ui/react-popover": "^1.1.14",
    "@radix-ui/react-scroll-area": "^1.2.9"
```

#### Действие 1.4: ВНЕДРИТЬ alias в vite.config.ts

```yaml
action: inject
path: vite.config.ts
line_number: 1
anchor: "import react from '@vitejs/plugin-react'"
position: before
```

```typescript
import path from 'path'
```

#### Действие 1.5: ВНЕДРИТЬ resolve config в vite.config.ts

```yaml
action: inject
path: vite.config.ts
line_number: 11
anchor: "RubyPlugin(),"
position: after
```

```typescript
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "app/frontend"),
    },
```

Примечание: Это заменяет закрывающую `],` и добавляет блок resolve.

#### Действие 1.6: ПЕРЕЗАПИСАТЬ application.css

```yaml
action: overwrite
path: app/frontend/entrypoints/application.css
```

```css
@import 'tailwindcss';
@import 'tw-animate-css';

@plugin '@tailwindcss/typography';
@plugin '@tailwindcss/forms';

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
  --mood-positive: oklch(0.7 0.15 145);
  --mood-neutral: oklch(0.7 0 0);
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
  --mood-positive: oklch(0.6 0.15 145);
  --mood-neutral: oklch(0.6 0 0);
  --mood-negative: oklch(0.5 0.2 25);
}

@theme inline {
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
  --color-mood-positive: var(--mood-positive);
  --color-mood-neutral: var(--mood-neutral);
  --color-mood-negative: var(--mood-negative);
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

### Команды проверки
```bash
make install
make typecheck
```

### Git Commit
```
[001] feat: completed track 01 - infrastructure setup
```

---

## Трек 02: Библиотечные файлы

### Цель
Создание утилитных функций, моковых данных и контекста воспроизведения.

### Контекст
Затрагиваемые файлы:
- `app/frontend/lib/utils.ts` (создать)
- `app/frontend/lib/mock-data.ts` (создать)
- `app/frontend/lib/playback-context.tsx` (создать)

### Действия

#### Действие 2.1: СОЗДАТЬ utils.ts

```yaml
action: create
path: app/frontend/lib/utils.ts
```

```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

#### Действие 2.2: СОЗДАТЬ mock-data.ts

```yaml
action: create
path: app/frontend/lib/mock-data.ts
```

```typescript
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
  mood: "positive" | "neutral" | "negative"
  summary: string
}

export const mockEntries: Entry[] = [
  {
    id: "1",
    title: "Идея для нового проекта",
    preview:
      "Сегодня в душе пришла мысль о том, как можно улучшить процесс записи голосовых заметок. Главное — минимизировать количество шагов...",
    fullText:
      "Сегодня в душе пришла мысль о том, как можно улучшить процесс записи голосовых заметок. Главное — минимизировать количество шагов между мыслью и её фиксацией.\n\nНужно чтобы интерфейс был максимально простым, без лишних кнопок и настроек. Одна кнопка — и ты уже записываешь.\n\nВажно также добавить AI-обработку, чтобы сырой поток сознания превращался в структурированный текст.",
    structuredText: [
      "Проблема: слишком много шагов для записи мысли",
      "Решение: минималистичный интерфейс",
      "Функция: AI-обработка для структурирования",
    ],
    rawText:
      "ээ сегодня в душе пришла мысль о том как можно улучшить процесс записи голосовых заметок ну главное минимизировать количество шагов между мыслью и её фиксацией нужно чтобы интерфейс был максимально простым без лишних кнопок и настроек одна кнопка и ты уже записываешь важно также добавить ai обработку чтобы сырой поток сознания превращался в структурированный текст",
    duration: 47,
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
    tags: ["Продукт", "Идеи"],
    mood: "positive",
    summary: "Концепция минималистичного голосового журнала с AI-обработкой для быстрой фиксации мыслей.",
  },
  {
    id: "2",
    title: "Разговор с психологом",
    preview:
      "После сессии чувствую себя немного легче. Обсудили тревожность и как она проявляется в повседневных ситуациях...",
    fullText:
      "После сессии чувствую себя немного легче. Обсудили тревожность и как она проявляется в повседневных ситуациях.\n\nВажный инсайт: я часто catastrophizing — предполагаю худший сценарий ещё до того, как что-то произойдёт.\n\nНужно практиковать технику «а что если всё будет хорошо?» вместо «а что если всё пойдёт не так?»",
    structuredText: [
      "Тема: работа с тревожностью",
      "Инсайт: склонность к catastrophizing",
      "Практика: переформулировать негативные ожидания",
    ],
    rawText:
      "после сессии чувствую себя немного легче обсудили тревожность и как она проявляется в повседневных ситуациях важный инсайт я часто catastrophizing предполагаю худший сценарий ещё до того как что-то произойдёт нужно практиковать технику а что если всё будет хорошо вместо а что если всё пойдёт не так",
    duration: 82,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    tags: ["Здоровье", "Психология"],
    mood: "neutral",
    summary: "Рефлексия после сессии с психологом о работе с тревожностью и catastrophizing.",
  },
  {
    id: "3",
    title: "Планы на отпуск",
    preview:
      "Думаю поехать в Грузию в конце месяца. Хочется гор, вина и хинкали. Нужно забронировать жильё в Тбилиси...",
    fullText:
      "Думаю поехать в Грузию в конце месяца. Хочется гор, вина и хинкали.\n\nНужно забронировать жильё в Тбилиси на первые 3 дня, потом арендовать машину и поехать в Кахетию.\n\nОбязательно заехать в Сигнахи — говорят там невероятный вид на долину.",
    structuredText: ["Направление: Грузия", "План: Тбилиси (3 дня) → Кахетия (машина)", "Must-see: Сигнахи"],
    rawText:
      "думаю поехать в грузию в конце месяца хочется гор вина и хинкали нужно забронировать жильё в тбилиси на первые три дня потом арендовать машину и поехать в кахетию обязательно заехать в сигнахи говорят там невероятный вид на долину",
    duration: 35,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26),
    tags: ["Путешествия"],
    mood: "positive",
    summary: "Планирование поездки в Грузию: Тбилиси, винодельни Кахетии и город любви Сигнахи.",
  },
  {
    id: "4",
    title: "Конфликт на работе",
    preview:
      "Сегодня неприятный разговор с менеджером. Он не понимает почему задача занимает больше времени чем он ожидал...",
    fullText:
      "Сегодня неприятный разговор с менеджером. Он не понимает почему задача занимает больше времени чем он ожидал.\n\nПроблема в том, что изначальная оценка была слишком оптимистичной, и я не настоял на пересмотре.\n\nНужно научиться лучше коммуницировать риски и не бояться говорить «это займёт дольше».",
    structuredText: [
      "Ситуация: конфликт из-за сроков",
      "Причина: оптимистичная оценка без корректировки",
      "Урок: коммуницировать риски раньше",
    ],
    rawText:
      "сегодня неприятный разговор с менеджером он не понимает почему задача занимает больше времени чем он ожидал проблема в том что изначальная оценка была слишком оптимистичной и я не настоял на пересмотре нужно научиться лучше коммуницировать риски и не бояться говорить это займёт дольше",
    duration: 54,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
    tags: ["Работа"],
    mood: "negative",
    summary: "Рефлексия о рабочем конфликте и необходимости лучше управлять ожиданиями.",
  },
]

export function getEntryById(id: string): Entry | undefined {
  return mockEntries.find((entry) => entry.id === id)
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 6) return "Доброй ночи"
  if (hour < 12) return "Доброе утро"
  if (hour < 18) return "Добрый день"
  return "Добрый вечер"
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  })
}

export function getRelativeTimeGroup(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return "Сегодня"
  if (days === 1) return "Вчера"
  if (days < 7) return "На этой неделе"
  return "Ранее"
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, "0")}`
}
```

#### Действие 2.3: СОЗДАТЬ playback-context.tsx

```yaml
action: create
path: app/frontend/lib/playback-context.tsx
```

```typescript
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

### Команды проверки
```bash
make typecheck
```

### Git Commit
```
[001] feat: completed track 02 - lib files
```

---

## Трек 03: UI-компоненты

### Цель
Создание базовых UI-компонентов (Button, Card).

### Контекст
Затрагиваемые файлы:
- `app/frontend/components/ui/button.tsx` (создать)
- `app/frontend/components/ui/card.tsx` (создать)

### Действия

#### Действие 3.1: СОЗДАТЬ button.tsx

```yaml
action: create
path: app/frontend/components/ui/button.tsx
```

```typescript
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
  },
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

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
```

#### Действие 3.2: СОЗДАТЬ card.tsx

```yaml
action: create
path: app/frontend/components/ui/card.tsx
```

```typescript
import * as React from "react"

import { cn } from "@/lib/utils"

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        className,
      )}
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
        className,
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className,
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
```

### Команды проверки
```bash
make typecheck
```

### Git Commit
```
[001] feat: completed track 03 - UI components
```

---

## Трек 04: Компоненты лейаута

### Цель
Создание компонентов лейаута (AppShell, BottomNav, FloatingRecordButton) с адаптацией под Inertia.js.

### Контекст
Затрагиваемые файлы:
- `app/frontend/components/layout/app-shell.tsx` (создать)
- `app/frontend/components/layout/bottom-nav.tsx` (создать)
- `app/frontend/components/layout/floating-record-button.tsx` (создать)

### Действия

#### Действие 4.1: СОЗДАТЬ app-shell.tsx

```yaml
action: create
path: app/frontend/components/layout/app-shell.tsx
```

```typescript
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

#### Действие 4.2: СОЗДАТЬ bottom-nav.tsx

```yaml
action: create
path: app/frontend/components/layout/bottom-nav.tsx
```

```typescript
import { Link, usePage } from "@inertiajs/react"
import { cn } from "@/lib/utils"
import { Layers, Search, User, Play, Square, Mic, Check } from "lucide-react"
import { usePlayback } from "@/lib/playback-context"

const navItems = [
  { href: "/", icon: Layers, label: "Поток" },
  { href: "/search", icon: Search, label: "Поиск" },
  { href: "/settings", icon: User, label: "Профиль" },
]

function WaveIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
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
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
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
                  "transition-all duration-200",
                )}
                aria-label={isPlaying ? "Остановить" : "Воспроизвести"}
              >
                {isPlaying ? (
                  <Square className="w-7 h-7 fill-current" />
                ) : (
                  <Play className="w-8 h-8 ml-1 fill-current" />
                )}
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
                  "transition-all duration-200",
                )}
                aria-label="Голосовой поиск"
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
                  "transition-all duration-200",
                )}
                aria-label="Сохранить настройки"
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
                  "transition-all duration-200",
                )}
                aria-label="Записать мысль"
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
                  isActive
                    ? "text-foreground bg-secondary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50",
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

#### Действие 4.3: СОЗДАТЬ floating-record-button.tsx

```yaml
action: create
path: app/frontend/components/layout/floating-record-button.tsx
```

```typescript
import { Link, usePage } from "@inertiajs/react"
import { Mic, Check } from "lucide-react"
import { cn } from "@/lib/utils"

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
          "transition-all duration-200",
        )}
        style={{
          right: "max(2rem, calc(50% - 420px - 72px - 24px))",
        }}
        aria-label="Сохранить настройки"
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
          "transition-all duration-200",
        )}
        style={{
          right: "max(2rem, calc(50% - 420px - 72px - 24px))",
        }}
        aria-label="Голосовой поиск"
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
        "transition-all duration-200",
      )}
      style={{
        right: "max(2rem, calc(50% - 420px - 72px - 24px))",
      }}
      aria-label="Записать мысль"
    >
      <WaveIcon className="w-8 h-8" />
    </Link>
  )
}

function WaveIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M2 12h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2v-6a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V8a2 2 0 0 1 2-2h2" />
    </svg>
  )
}
```

### Команды проверки
```bash
make typecheck
```

### Git Commit
```
[001] feat: completed track 04 - layout components
```

---

## Трек 05: Компоненты потока

### Цель
Создание компонентов фичи потока с адаптацией под Inertia.js.

### Контекст
Затрагиваемые файлы:
- `app/frontend/components/features/stream/entry-timeline.tsx` (создать)
- `app/frontend/components/features/stream/entry-card.tsx` (создать)
- `app/frontend/components/features/stream/stream-header.tsx` (создать)
- `app/frontend/components/features/stream/calendar-picker.tsx` (создать)

### Действия

#### Действие 5.1: СОЗДАТЬ entry-timeline.tsx

```yaml
action: create
path: app/frontend/components/features/stream/entry-timeline.tsx
```

```typescript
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
    {} as Record<string, typeof mockEntries>,
  )

  const groupOrder = ["Сегодня", "Вчера", "На этой неделе", "Ранее"]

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

#### Действие 5.2: СОЗДАТЬ entry-card.tsx

```yaml
action: create
path: app/frontend/components/features/stream/entry-card.tsx
```

```typescript
import { Link } from "@inertiajs/react"
import { type Entry, formatTime } from "@/lib/mock-data"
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
          <span className="text-sm text-muted-foreground">Кристаллизация мыслей...</span>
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

          <div
            className={cn("w-2 h-2 rounded-full ml-auto", moodColors[entry.mood])}
            aria-label={`Настроение: ${entry.mood}`}
          />
        </div>
      </article>
    </Link>
  )
}
```

#### Действие 5.3: СОЗДАТЬ stream-header.tsx

```yaml
action: create
path: app/frontend/components/features/stream/stream-header.tsx
```

```typescript
import { useEffect, useState } from "react"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import { getGreeting, formatDate } from "@/lib/mock-data"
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

        {/* Кнопка календаря для десктопа */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setIsCalendarOpen(!isCalendarOpen)}
            className={cn(
              "flex items-center gap-2",
              "px-4 py-2.5 rounded-xl",
              "bg-secondary hover:bg-secondary/80",
              "border border-border",
              "text-foreground",
              "transition-colors duration-200",
            )}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-sm font-medium">Выбрать период</span>
          </button>

          {/* Выпадающий календарь */}
          {isCalendarOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsCalendarOpen(false)} />
              <div className="absolute top-full right-0 mt-2 w-80 bg-card border border-border rounded-2xl p-5 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-200">
                {/* Навигация по месяцам */}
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

                {/* Дни недели */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {WEEKDAYS.map((day) => (
                    <div key={day} className="text-center text-xs text-muted-foreground py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Сетка дней */}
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

                {/* Информация о выбранном диапазоне */}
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

                {/* Действия */}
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
```

#### Действие 5.4: СОЗДАТЬ calendar-picker.tsx

```yaml
action: create
path: app/frontend/components/features/stream/calendar-picker.tsx
```

```typescript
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
      {/* Навигация по месяцам */}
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

      {/* Дни недели */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs text-muted-foreground py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Сетка дней */}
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

      {/* Информация о выбранном диапазоне */}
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

      {/* Действия */}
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
      {/* FAB-кнопка календаря - только для мобильных */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "md:hidden fixed z-50",
          "left-4 bottom-20",
          "w-14 h-14 rounded-full",
          "bg-secondary backdrop-blur-sm",
          "border border-border",
          "flex items-center justify-center",
          "text-foreground",
          "shadow-lg",
          "active:scale-95",
          "transition-all duration-200",
        )}
        aria-label="Выбрать период"
      >
        <Calendar className="w-6 h-6" />
      </button>

      {/* Мобильная модалка */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          {/* Фон */}
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

          {/* Модальное окно */}
          <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border rounded-t-3xl p-6 animate-in slide-in-from-bottom duration-300">
            {/* Заголовок */}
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

      {/* Десктопный выпадающий список */}
      {isOpen && (
        <div className="hidden md:block fixed inset-0 z-[100]">
          {/* Фон */}
          <div className="absolute inset-0" onClick={() => setIsOpen(false)} />

          {/* Выпадающий список позиционирован под кнопкой */}
          <div className="absolute top-20 right-4 lg:right-auto lg:left-[calc(50%+200px)] w-80 bg-card border border-border rounded-2xl p-5 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <CalendarContent />
          </div>
        </div>
      )}
    </>
  )
}
```

### Команды проверки
```bash
make typecheck
```

### Git Commit
```
[001] feat: completed track 05 - stream components
```

---

## Трек 06: Страница + Rails

### Цель
Создание компонента домашней страницы и Rails-контроллера/маршрута.

### Контекст
Затрагиваемые файлы:
- `app/frontend/pages/home/index.tsx` (создать)
- `app/controllers/home_controller.rb` (создать)
- `config/routes.rb` (внедрить)

### Действия

#### Действие 6.1: СОЗДАТЬ home/index.tsx

```yaml
action: create
path: app/frontend/pages/home/index.tsx
```

```typescript
import { Head } from "@inertiajs/react"
import { AppShell } from "@/components/layout/app-shell"
import { EntryTimeline } from "@/components/features/stream/entry-timeline"
import { CalendarPicker } from "@/components/features/stream/calendar-picker"

export default function HomePage() {
  return (
    <AppShell>
      <Head title="MindStream - Голосовой журнал" />
      <div className="min-h-dvh">
        <EntryTimeline />
        <CalendarPicker />
      </div>
    </AppShell>
  )
}
```

#### Действие 6.2: СОЗДАТЬ home_controller.rb

```yaml
action: create
path: app/controllers/home_controller.rb
```

```ruby
# frozen_string_literal: true

class HomeController < ApplicationController
  def index
    render inertia: "home/index"
  end
end
```

#### Действие 6.3: ВНЕДРИТЬ маршрут в routes.rb

```yaml
action: inject
path: config/routes.rb
line_number: 7
anchor: "root 'inertia_example#index'"
position: replace
```

```ruby
root "home#index"
```

### Команды проверки
```bash
make dev
# Открыть http://localhost:3000 в браузере
```

### Git Commit
```
[001] feat: completed track 06 - page and Rails route
```

---

## Финальная проверка

```bash
make install
make typecheck
make dev
```

Откройте http://localhost:3000 и проверьте:
- [ ] Домашняя страница загружается с таймлайном
- [ ] Записи отображаются сгруппированными по дате
- [ ] Календарь работает на мобильных и десктопе
- [ ] Навигация работает (нижняя панель на мобильных, сайдбар на десктопе)
- [ ] CSS-переменные светлой/тёмной темы применены

---
> **Последнее обновление:** 2025-12-27
