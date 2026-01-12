# Specification: 001-feat-home-stream-page

> Based on draft: [001-feat-home-stream-page](../01_backlog/001-feat-home-stream-page.md)

## Technical Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Backend | Ruby on Rails | 8.1.1 |
| Frontend | React | 19.2 |
| Frontend Framework | Inertia.js | 2.3.4 |
| Build Tool | Vite | 7.3.0 |
| CSS | Tailwind CSS | 4.1.18 |
| UI Components | Shadcn/ui | latest |
| Icons | Lucide React | latest |

---

## Data Layer

### Database Changes

**На этом этапе БД не требуется** — используем mock data.

| Table | Field | Type | Notes |
|-------|-------|------|-------|
| — | — | — | Mock data only |

### TypeScript Interfaces

```typescript
// app/frontend/types/entry.ts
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
```

---

## Logic Layer

### Controllers/Handlers

| Endpoint | Method | Controller | Purpose |
|----------|--------|------------|---------|
| `/` | GET | `HomeController#index` | Render home page with Inertia |

**Rails Controller:**
```ruby
# app/controllers/home_controller.rb
class HomeController < ApplicationController
  def index
    render inertia: "home/index"
  end
end
```

**Routes:**
```ruby
# config/routes.rb
root "home#index"
```

### Services

Нет серверной логики на этом этапе.

---

## Interface Layer

### Files to Migrate

#### 1. Core Infrastructure

| Source | Destination | Adaptations |
|--------|-------------|-------------|
| `styles/globals.css` | `app/frontend/entrypoints/application.css` | Merge with existing |
| `lib/utils.ts` | `app/frontend/lib/utils.ts` | Create file |
| `lib/mock-data.ts` | `app/frontend/lib/mock-data.ts` | Create file |
| `lib/playback-context.tsx` | `app/frontend/lib/playback-context.tsx` | Create file |

#### 2. UI Components (Shadcn)

Минимальный набор для главной страницы:

| Component | Source | Required Radix Package |
|-----------|--------|------------------------|
| `button.tsx` | `components/ui/button.tsx` | — |
| `card.tsx` | `components/ui/card.tsx` | — |
| `calendar.tsx` | `components/ui/calendar.tsx` | `react-day-picker` |
| `popover.tsx` | `components/ui/popover.tsx` | `@radix-ui/react-popover` |
| `scroll-area.tsx` | `components/ui/scroll-area.tsx` | `@radix-ui/react-scroll-area` |

#### 3. Layout Components

| Source | Destination | Adaptations |
|--------|-------------|-------------|
| `components/layout/app-shell.tsx` | `app/frontend/components/layout/app-shell.tsx` | Replace `usePathname()` → `usePage()` |
| `components/layout/bottom-nav.tsx` | `app/frontend/components/layout/bottom-nav.tsx` | Replace `usePathname()` → `usePage()` |
| `components/layout/floating-record-button.tsx` | `app/frontend/components/layout/floating-record-button.tsx` | Replace `Link` import |

#### 4. Stream Components

| Source | Destination | Adaptations |
|--------|-------------|-------------|
| `components/stream/entry-timeline.tsx` | `app/frontend/components/features/stream/entry-timeline.tsx` | Fix imports |
| `components/stream/entry-card.tsx` | `app/frontend/components/features/stream/entry-card.tsx` | Replace `Link` |
| `components/stream/stream-header.tsx` | `app/frontend/components/features/stream/stream-header.tsx` | Fix imports |
| `components/stream/calendar-picker.tsx` | `app/frontend/components/features/stream/calendar-picker.tsx` | Fix imports |

#### 5. Page Component

| Source | Destination |
|--------|-------------|
| `app/(main)/page.tsx` | `app/frontend/pages/home/index.tsx` |

---

## Code Adaptations

### 1. Next.js → Inertia.js

**Navigation:**
```typescript
// BEFORE (Next.js)
import Link from "next/link"
import { usePathname } from "next/navigation"

// AFTER (Inertia.js)
import { Link, usePage } from "@inertiajs/react"
const { url } = usePage()
```

**"use client" directive:**
```typescript
// BEFORE (Next.js)
"use client"

// AFTER (Inertia.js)
// Remove - not needed
```

### 2. Import Aliases

**Configure Vite:**
```typescript
// vite.config.ts
resolve: {
  alias: {
    "@": path.resolve(__dirname, "app/frontend"),
  },
},
```

**Or use relative imports:**
```typescript
// BEFORE
import { cn } from "@/lib/utils"

// AFTER (option 1 - alias)
import { cn } from "@/lib/utils"

// AFTER (option 2 - relative)
import { cn } from "../../lib/utils"
```

### 3. CSS Theme Variables

**Add to `application.css`:**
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
  --radius: 0.625rem;
  /* ... mood colors */
  --mood-positive: oklch(0.7 0.15 145);
  --mood-neutral: oklch(0.7 0 0);
  --mood-negative: oklch(0.6 0.2 25);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  /* ... dark theme overrides */
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  /* ... all color mappings */
  --color-mood-positive: var(--mood-positive);
  --color-mood-neutral: var(--mood-neutral);
  --color-mood-negative: var(--mood-negative);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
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

---

## NPM Packages

```bash
npm install \
  clsx \
  tailwind-merge \
  class-variance-authority \
  lucide-react \
  date-fns \
  tw-animate-css \
  @radix-ui/react-popover \
  @radix-ui/react-scroll-area \
  react-day-picker
```

---

## Makefile Commands

**Создать `Makefile` в корне проекта:**

```makefile
# Makefile

.PHONY: install dev build test lint clean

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

**Добавить в `package.json` scripts:**

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint app/frontend",
    "typecheck": "tsc --noEmit",
    "test": "echo 'No tests configured yet'"
  }
}
```

---

## Final Directory Structure

```
app/frontend/
├── entrypoints/
│   ├── inertia.tsx          # existing
│   └── application.css      # updated with theme vars
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── calendar.tsx
│   │   ├── popover.tsx
│   │   └── scroll-area.tsx
│   ├── layout/
│   │   ├── app-shell.tsx
│   │   ├── bottom-nav.tsx
│   │   └── floating-record-button.tsx
│   └── features/
│       └── stream/
│           ├── entry-timeline.tsx
│           ├── entry-card.tsx
│           ├── stream-header.tsx
│           └── calendar-picker.tsx
├── lib/
│   ├── utils.ts
│   ├── mock-data.ts
│   └── playback-context.tsx
├── pages/
│   ├── inertia_example/     # existing
│   │   └── index.tsx
│   └── home/
│       └── index.tsx        # NEW - main page
└── types/
    └── entry.ts
```

---

## Edge Cases

| Case | Handling |
|------|----------|
| Empty entries list | Show empty state with message |
| Audio not available | Hide audio controls, show text only |
| Long entry text | `line-clamp-2` CSS for preview |
| Many tags | Show only first 2 tags |

---

## Testing Strategy

| Test Type | What to verify |
|-----------|----------------|
| Visual (Manual) | UI renders correctly, responsive design |
| E2E | Page loads at `/`, entries display, navigation works |
| Unit (Components) | EntryCard renders with props, timeline groups entries |

---

## Implementation Order

1. **Makefile + Scripts** — Create Makefile, update package.json scripts
2. **Infrastructure** — CSS variables, utils, npm packages (`make install`)
3. **UI Components** — button, card, popover, calendar, scroll-area
4. **Layout** — app-shell, bottom-nav, floating-record-button
5. **Stream Components** — entry-timeline, entry-card, stream-header, calendar-picker
6. **Page + Route** — home/index.tsx, HomeController, routes.rb
7. **Testing** — `make lint`, `make typecheck`, manual verification

---
> **Last updated:** 2025-12-27
