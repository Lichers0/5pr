# MindStream UI Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Имплементировать UI страницы из inbox_sources/mind-stream-ui-structure в Rails + Inertia.js + React проект.

**Architecture:** Адаптация Next.js App Router компонентов под Inertia.js. Все страницы рендерятся через Rails контроллеры с `render inertia:`. Навигация через Link из @inertiajs/react. Компоненты shadcn/ui style с Tailwind CSS.

**Tech Stack:** Rails 8.1, React 19, Inertia.js 2.3, TypeScript 5.9, Tailwind CSS 4.1, Lucide React

---

## Phase 1: Infrastructure Setup

### Task 1.1: Install npm dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install dependencies**

Run:
```bash
cd /Users/Denis/busines/projects/5pr/server/main && npm install clsx tailwind-merge class-variance-authority lucide-react @radix-ui/react-slot @radix-ui/react-dropdown-menu @radix-ui/react-switch @radix-ui/react-select @radix-ui/react-tabs
```

**Step 2: Verify installation**

Run: `npm ls clsx tailwind-merge lucide-react`
Expected: packages listed without errors

---

### Task 1.2: Create lib/utils.ts

**Files:**
- Create: `app/frontend/lib/utils.ts`

**Step 1: Create utils file**

```typescript
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

---

### Task 1.3: Configure TypeScript paths

**Files:**
- Modify: `tsconfig.app.json`

**Step 1: Add path alias**

Add to compilerOptions:
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["app/frontend/*"]
    }
  }
}
```

---

### Task 1.4: Configure Vite aliases

**Files:**
- Modify: `vite.config.ts`

**Step 1: Add resolve alias**

```typescript
import { resolve } from 'path'

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'app/frontend')
    }
  }
})
```

---

### Task 1.5: Add CSS variables for theme

**Files:**
- Modify: `app/frontend/entrypoints/application.css` (or create new)

**Step 1: Add CSS variables**

```css
@layer base {
  :root {
    --background: 245 243 239;
    --foreground: 26 26 26;
    --card: 255 255 255;
    --card-foreground: 26 26 26;
    --primary: 99 102 241;
    --primary-foreground: 255 255 255;
    --secondary: 243 244 246;
    --secondary-foreground: 26 26 26;
    --muted: 243 244 246;
    --muted-foreground: 107 114 128;
    --accent: 243 244 246;
    --accent-foreground: 26 26 26;
    --destructive: 239 68 68;
    --border: 229 231 235;
    --ring: 99 102 241;
    --mood-positive: 16 185 129;
    --mood-neutral: 156 163 175;
    --mood-negative: 239 68 68;
  }

  .dark {
    --background: 42 42 53;
    --foreground: 250 250 250;
    --card: 55 55 70;
    --card-foreground: 250 250 250;
    --primary: 129 140 248;
    --primary-foreground: 26 26 26;
    --secondary: 55 55 70;
    --secondary-foreground: 250 250 250;
    --muted: 55 55 70;
    --muted-foreground: 161 161 170;
    --accent: 55 55 70;
    --accent-foreground: 250 250 250;
    --destructive: 239 68 68;
    --border: 63 63 70;
    --ring: 129 140 248;
    --mood-positive: 52 211 153;
    --mood-neutral: 161 161 170;
    --mood-negative: 248 113 113;
  }
}
```

---

## Phase 2: Core Lib Files

### Task 2.1: Create mock-data.ts

**Files:**
- Create: `app/frontend/lib/mock-data.ts`

**Step 1: Create file with Entry interface and mock data**

Copy from `inbox_sources/mind-stream-ui-structure/lib/mock-data.ts` without changes.

---

### Task 2.2: Create playback-context.tsx

**Files:**
- Create: `app/frontend/lib/playback-context.tsx`

**Step 1: Create context file**

Copy from `inbox_sources/mind-stream-ui-structure/lib/playback-context.tsx`, remove "use client" directive.

---

## Phase 3: UI Components (shadcn style)

### Task 3.1: Create Button component

**Files:**
- Create: `app/frontend/components/ui/button.tsx`

**Step 1: Create button component**

Copy from `inbox_sources/mind-stream-ui-structure/components/ui/button.tsx`.

---

### Task 3.2: Create DropdownMenu component

**Files:**
- Create: `app/frontend/components/ui/dropdown-menu.tsx`

**Step 1: Create dropdown-menu component**

Copy from `inbox_sources/mind-stream-ui-structure/components/ui/dropdown-menu.tsx`.

---

### Task 3.3: Create Switch component

**Files:**
- Create: `app/frontend/components/ui/switch.tsx`

**Step 1: Create switch component**

Copy from `inbox_sources/mind-stream-ui-structure/components/ui/switch.tsx`.

---

### Task 3.4: Create Select component

**Files:**
- Create: `app/frontend/components/ui/select.tsx`

**Step 1: Create select component**

Copy from `inbox_sources/mind-stream-ui-structure/components/ui/select.tsx`.

---

### Task 3.5: Create Badge component

**Files:**
- Create: `app/frontend/components/ui/badge.tsx`

**Step 1: Create badge component**

Copy from `inbox_sources/mind-stream-ui-structure/components/ui/badge.tsx`.

---

## Phase 4: Layout Components

### Task 4.1: Create AppShell component

**Files:**
- Create: `app/frontend/components/layout/app-shell.tsx`

**Step 1: Create AppShell**

Adapt from `inbox_sources`:
- Replace `usePathname()` with `usePage().url` from @inertiajs/react
- Remove "use client"

```typescript
import type { ReactNode } from "react"
import { usePage } from "@inertiajs/react"
import { BottomNav } from "./bottom-nav"
import { FloatingRecordButton } from "./floating-record-button"
import { PlaybackProvider } from "@/lib/playback-context"

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const { url } = usePage()
  const isRecording = url === "/record"
  const isEntryPage = url.startsWith("/entries/")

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

---

### Task 4.2: Create BottomNav component

**Files:**
- Create: `app/frontend/components/layout/bottom-nav.tsx`

**Step 1: Create BottomNav**

Adapt from `inbox_sources`:
- Replace `Link from "next/link"` with `Link from "@inertiajs/react"`
- Replace `usePathname()` with `usePage().url`
- Change `/entry/` to `/entries/` (Rails convention)

---

### Task 4.3: Create FloatingRecordButton component

**Files:**
- Create: `app/frontend/components/layout/floating-record-button.tsx`

**Step 1: Create FloatingRecordButton**

Adapt from `inbox_sources`:
- Replace `Link from "next/link"` with `Link from "@inertiajs/react"`
- Replace `usePathname()` with `usePage().url`

---

### Task 4.4: Create default Layout

**Files:**
- Modify: `app/frontend/entrypoints/inertia.tsx`

**Step 1: Add default layout**

```typescript
import { AppShell } from '@/components/layout/app-shell'

// In resolve function:
page.default.layout ||= (page: ReactNode) => <AppShell>{page}</AppShell>
```

---

## Phase 5: Stream Page (Home)

### Task 5.1: Create StreamController

**Files:**
- Create: `app/controllers/stream_controller.rb`

**Step 1: Create controller**

```ruby
# frozen_string_literal: true

class StreamController < ApplicationController
  def index
    render inertia: 'stream/index'
  end
end
```

---

### Task 5.2: Add stream routes

**Files:**
- Modify: `config/routes.rb`

**Step 1: Add route**

```ruby
root 'stream#index'
```

---

### Task 5.3: Create StreamHeader component

**Files:**
- Create: `app/frontend/components/stream/stream-header.tsx`

**Step 1: Create component**

Copy from `inbox_sources`, remove "use client".

---

### Task 5.4: Create EntryCard component

**Files:**
- Create: `app/frontend/components/stream/entry-card.tsx`

**Step 1: Create component**

Adapt from `inbox_sources`:
- Replace `Link from "next/link"` with `Link from "@inertiajs/react"`
- Change href to `/entries/${entry.id}`

---

### Task 5.5: Create EntryTimeline component

**Files:**
- Create: `app/frontend/components/stream/entry-timeline.tsx`

**Step 1: Create component**

Copy from `inbox_sources`.

---

### Task 5.6: Create CalendarPicker component

**Files:**
- Create: `app/frontend/components/stream/calendar-picker.tsx`

**Step 1: Create component**

Copy from `inbox_sources`, remove "use client".

---

### Task 5.7: Create Stream page

**Files:**
- Create: `app/frontend/pages/stream/index.tsx`

**Step 1: Create page**

```typescript
import { Head } from '@inertiajs/react'
import { EntryTimeline } from "@/components/stream/entry-timeline"
import { CalendarPicker } from "@/components/stream/calendar-picker"

export default function StreamPage() {
  return (
    <>
      <Head title="Поток — MindStream" />
      <div className="min-h-dvh">
        <EntryTimeline />
        <CalendarPicker />
      </div>
    </>
  )
}
```

---

### Task 5.8: Verify Stream page

Run: `make dev`
Navigate to: `http://localhost:3000`
Expected: Stream page renders with mock entries

---

## Phase 6: Entry Page

### Task 6.1: Create EntriesController

**Files:**
- Create: `app/controllers/entries_controller.rb`

**Step 1: Create controller**

```ruby
# frozen_string_literal: true

class EntriesController < ApplicationController
  def show
    render inertia: 'entries/show', props: {
      id: params[:id]
    }
  end
end
```

---

### Task 6.2: Add entries routes

**Files:**
- Modify: `config/routes.rb`

**Step 1: Add route**

```ruby
resources :entries, only: [:show]
```

---

### Task 6.3: Create EntrySynthesis component

**Files:**
- Create: `app/frontend/components/entry/entry-synthesis.tsx`

**Step 1: Create component**

Copy from `inbox_sources`.

---

### Task 6.4: Create EntryContent component

**Files:**
- Create: `app/frontend/components/entry/entry-content.tsx`

**Step 1: Create component**

Copy from `inbox_sources`, remove "use client".

---

### Task 6.5: Create EntryHeader component

**Files:**
- Create: `app/frontend/components/entry/entry-header.tsx`

**Step 1: Create component**

Copy from `inbox_sources`, remove "use client".

---

### Task 6.6: Create EntryFooter component

**Files:**
- Create: `app/frontend/components/entry/entry-footer.tsx`

**Step 1: Create component**

Copy from `inbox_sources`.

---

### Task 6.7: Create EntryPageClient component

**Files:**
- Create: `app/frontend/components/entry/entry-page-client.tsx`

**Step 1: Create component**

Copy from `inbox_sources`, remove "use client".

---

### Task 6.8: Create Entry show page

**Files:**
- Create: `app/frontend/pages/entries/show.tsx`

**Step 1: Create page**

```typescript
import { Head } from '@inertiajs/react'
import { getEntryById } from "@/lib/mock-data"
import { EntryHeader } from "@/components/entry/entry-header"
import { EntryContent } from "@/components/entry/entry-content"
import { EntryFooter } from "@/components/entry/entry-footer"
import { EntrySynthesis } from "@/components/entry/entry-synthesis"
import { EntryPageClient } from "@/components/entry/entry-page-client"

interface EntryPageProps {
  id: string
}

export default function EntryPage({ id }: EntryPageProps) {
  const entry = getEntryById(id)

  if (!entry) {
    return <div>Entry not found</div>
  }

  return (
    <>
      <Head title={`${entry.title} — MindStream`} />
      <div className="min-h-dvh pb-24">
        <div className="max-w-[800px] mx-auto">
          <EntryHeader entry={entry} />
          <EntryPageClient entry={entry}>
            <div className="px-6 py-6 space-y-8">
              <EntrySynthesis entry={entry} />
              <EntryContent entry={entry} />
            </div>
            <EntryFooter entry={entry} />
          </EntryPageClient>
        </div>
      </div>
    </>
  )
}
```

---

### Task 6.9: Verify Entry page

Run: `make dev`
Navigate to: `http://localhost:3000/entries/1`
Expected: Entry detail page renders with mock entry

---

## Phase 7: Search Page

### Task 7.1: Create SearchController

**Files:**
- Create: `app/controllers/search_controller.rb`

**Step 1: Create controller**

```ruby
# frozen_string_literal: true

class SearchController < ApplicationController
  def index
    render inertia: 'search/index'
  end
end
```

---

### Task 7.2: Add search routes

**Files:**
- Modify: `config/routes.rb`

**Step 1: Add route**

```ruby
get 'search', to: 'search#index'
```

---

### Task 7.3: Create SearchInput component

**Files:**
- Create: `app/frontend/components/search/search-input.tsx`

**Step 1: Create component**

Copy from `inbox_sources`, remove "use client".

---

### Task 7.4: Create SearchSuggestions component

**Files:**
- Create: `app/frontend/components/search/search-suggestions.tsx`

**Step 1: Create component**

Copy from `inbox_sources`.

---

### Task 7.5: Create SearchResults component

**Files:**
- Create: `app/frontend/components/search/search-results.tsx`

**Step 1: Create component**

Copy from `inbox_sources`.

---

### Task 7.6: Create SearchInterface component

**Files:**
- Create: `app/frontend/components/search/search-interface.tsx`

**Step 1: Create component**

Copy from `inbox_sources`, remove "use client".

---

### Task 7.7: Create Search page

**Files:**
- Create: `app/frontend/pages/search/index.tsx`

**Step 1: Create page**

```typescript
import { Head } from '@inertiajs/react'
import { SearchInterface } from "@/components/search/search-interface"

export default function SearchPage() {
  return (
    <>
      <Head title="Поиск — MindStream" />
      <SearchInterface />
    </>
  )
}
```

---

### Task 7.8: Verify Search page

Run: `make dev`
Navigate to: `http://localhost:3000/search`
Expected: Search page renders

---

## Phase 8: Settings Page

### Task 8.1: Create SettingsController

**Files:**
- Create: `app/controllers/settings_controller.rb`

**Step 1: Create controller**

```ruby
# frozen_string_literal: true

class SettingsController < ApplicationController
  def index
    render inertia: 'settings/index'
  end
end
```

---

### Task 8.2: Add settings routes

**Files:**
- Modify: `config/routes.rb`

**Step 1: Add route**

```ruby
get 'settings', to: 'settings#index'
```

---

### Task 8.3: Create ProfileSection component

**Files:**
- Create: `app/frontend/components/settings/profile-section.tsx`

**Step 1: Create component**

Copy from `inbox_sources`.

---

### Task 8.4: Create DataSection component

**Files:**
- Create: `app/frontend/components/settings/data-section.tsx`

**Step 1: Create component**

Copy from `inbox_sources`.

---

### Task 8.5: Create SecuritySection component

**Files:**
- Create: `app/frontend/components/settings/security-section.tsx`

**Step 1: Create component**

Copy from `inbox_sources`.

---

### Task 8.6: Create DangerSection component

**Files:**
- Create: `app/frontend/components/settings/danger-section.tsx`

**Step 1: Create component**

Copy from `inbox_sources`.

---

### Task 8.7: Create SettingsInterface component

**Files:**
- Create: `app/frontend/components/settings/settings-interface.tsx`

**Step 1: Create component**

Copy from `inbox_sources`, remove "use client".

---

### Task 8.8: Create Settings page

**Files:**
- Create: `app/frontend/pages/settings/index.tsx`

**Step 1: Create page**

```typescript
import { Head } from '@inertiajs/react'
import { SettingsInterface } from "@/components/settings/settings-interface"

export default function SettingsPage() {
  return (
    <>
      <Head title="Настройки — MindStream" />
      <SettingsInterface />
    </>
  )
}
```

---

### Task 8.9: Verify Settings page

Run: `make dev`
Navigate to: `http://localhost:3000/settings`
Expected: Settings page renders

---

## Phase 9: Record Page

### Task 9.1: Create RecordController

**Files:**
- Create: `app/controllers/record_controller.rb`

**Step 1: Create controller**

```ruby
# frozen_string_literal: true

class RecordController < ApplicationController
  def index
    render inertia: 'record/index'
  end
end
```

---

### Task 9.2: Add record routes

**Files:**
- Modify: `config/routes.rb`

**Step 1: Add route**

```ruby
get 'record', to: 'record#index'
```

---

### Task 9.3: Create RecordingInterface component

**Files:**
- Create: `app/frontend/components/record/recording-interface.tsx`

**Step 1: Create component**

Adapt from `inbox_sources`:
- Remove "use client"
- Replace `useRouter()` with `router` from @inertiajs/react

```typescript
import { useState, useEffect, useCallback } from "react"
import { router } from "@inertiajs/react"
import { cn } from "@/lib/utils"
import { formatDuration } from "@/lib/mock-data"
import { Square } from "lucide-react"

// ... rest of component with router.visit('/') instead of router.push('/')
```

---

### Task 9.4: Create Record page

**Files:**
- Create: `app/frontend/pages/record/index.tsx`

**Step 1: Create page**

```typescript
import { Head } from '@inertiajs/react'
import { RecordingInterface } from "@/components/record/recording-interface"

export default function RecordPage() {
  return (
    <>
      <Head title="Запись — MindStream" />
      <RecordingInterface />
    </>
  )
}

// Override layout for record page (no shell)
RecordPage.layout = (page: React.ReactNode) => page
```

---

### Task 9.5: Verify Record page

Run: `make dev`
Navigate to: `http://localhost:3000/record`
Expected: Recording interface renders without shell

---

## Phase 10: Final Cleanup

### Task 10.1: Update routes.rb final

**Files:**
- Modify: `config/routes.rb`

**Step 1: Final routes**

```ruby
Rails.application.routes.draw do
  root 'stream#index'

  resources :entries, only: [:show]
  get 'search', to: 'search#index'
  get 'settings', to: 'settings#index'
  get 'record', to: 'record#index'

  get "up" => "rails/health#show", as: :rails_health_check
end
```

---

### Task 10.2: Run typecheck

Run: `make typecheck`
Expected: No TypeScript errors

---

### Task 10.3: Run lint

Run: `make lint`
Expected: No linting errors

---

### Task 10.4: Full navigation test

Manually test:
1. `/` - Stream page with entries
2. Click entry → `/entries/1` - Entry detail
3. Bottom nav → `/search` - Search page
4. Bottom nav → `/settings` - Settings page
5. FAB button → `/record` - Recording (no shell)
6. Back to `/` from record

Expected: All pages render, navigation works

---

## Summary

**Total Tasks:** 45+ micro-tasks across 10 phases

**Key Adaptations from Next.js to Inertia:**
- `usePathname()` → `usePage().url`
- `useRouter()` → `router` from @inertiajs/react
- `Link from "next/link"` → `Link from "@inertiajs/react"`
- `notFound()` → handled in Rails controller
- Remove "use client" directives
- Server component logic → client-side with props from Rails

**File Structure:**
```
app/
├── controllers/
│   ├── stream_controller.rb
│   ├── entries_controller.rb
│   ├── search_controller.rb
│   ├── settings_controller.rb
│   └── record_controller.rb
└── frontend/
    ├── components/
    │   ├── layout/
    │   │   ├── app-shell.tsx
    │   │   ├── bottom-nav.tsx
    │   │   └── floating-record-button.tsx
    │   ├── stream/
    │   │   ├── stream-header.tsx
    │   │   ├── entry-card.tsx
    │   │   ├── entry-timeline.tsx
    │   │   └── calendar-picker.tsx
    │   ├── entry/
    │   │   ├── entry-header.tsx
    │   │   ├── entry-content.tsx
    │   │   ├── entry-synthesis.tsx
    │   │   ├── entry-footer.tsx
    │   │   └── entry-page-client.tsx
    │   ├── search/
    │   │   ├── search-interface.tsx
    │   │   ├── search-input.tsx
    │   │   ├── search-suggestions.tsx
    │   │   └── search-results.tsx
    │   ├── settings/
    │   │   ├── settings-interface.tsx
    │   │   ├── profile-section.tsx
    │   │   ├── data-section.tsx
    │   │   ├── security-section.tsx
    │   │   └── danger-section.tsx
    │   ├── record/
    │   │   └── recording-interface.tsx
    │   └── ui/
    │       ├── button.tsx
    │       ├── dropdown-menu.tsx
    │       ├── switch.tsx
    │       ├── select.tsx
    │       └── badge.tsx
    ├── lib/
    │   ├── utils.ts
    │   ├── mock-data.ts
    │   └── playback-context.tsx
    └── pages/
        ├── stream/
        │   └── index.tsx
        ├── entries/
        │   └── show.tsx
        ├── search/
        │   └── index.tsx
        ├── settings/
        │   └── index.tsx
        └── record/
            └── index.tsx
```
