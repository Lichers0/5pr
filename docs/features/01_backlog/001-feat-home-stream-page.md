# 001-feat-home-stream-page

## 1. Feature Name
001-feat-home-stream-page

## 2. Elevator Pitch
Перенос главной страницы (лента записей/stream) из Next.js прототипа в Rails + Inertia.js проект. Страница отображает временную шкалу голосовых записей пользователя с возможностью выбора даты через календарь.

## 3. Problem & Value (User Stories)
- As User, I want to see my voice entries in a timeline, so that I can browse my thought history
- As User, I want to filter entries by date using calendar, so that I can find specific recordings
- As User, I want to play audio directly from the feed, so that I can quickly listen to entries

## 4. Happy Path Scenario
1. User opens the app at root URL `/`
2. System displays timeline with today's voice entries
3. User can scroll through entries, click to expand/play
4. User selects a date in calendar picker
5. System filters entries for selected date
6. Result: User sees their voice journal organized by time

## 5. Non-goals
- Audio recording functionality (separate feature)
- Entry detail page (separate feature)
- Search functionality (separate feature)
- Backend API implementation (separate feature)

## 6. Technical Assumptions
- **Backend:** Rails 8 with Inertia.js
- **Frontend:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS 4 (already configured)
- **UI Library:** Shadcn/ui components (need to add)
- **Source:** `inbox_sources/mind-stream-ui-structure/`

### Components to migrate:
```
inbox_sources/mind-stream-ui-structure/
├── components/
│   ├── ui/                    → app/frontend/components/ui/
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── calendar.tsx
│   │   ├── popover.tsx
│   │   ├── scroll-area.tsx
│   │   └── ...
│   ├── layout/                → app/frontend/components/layout/
│   │   ├── app-shell.tsx
│   │   ├── bottom-nav.tsx
│   │   └── floating-record-button.tsx
│   └── stream/                → app/frontend/components/features/stream/
│       ├── entry-timeline.tsx
│       ├── timeline-entry.tsx
│       ├── audio-player.tsx
│       └── calendar-picker.tsx
├── lib/
│   ├── utils.ts               → app/frontend/lib/utils.ts
│   ├── mock-data.ts           → app/frontend/lib/mock-data.ts
│   └── playback-context.tsx   → app/frontend/lib/playback-context.tsx
└── app/(main)/page.tsx        → app/frontend/pages/home/index.tsx
```

### CSS Theme Variables (CRITICAL)
Перенести из `inbox_sources/.../styles/globals.css` → `app/frontend/entrypoints/application.css`:

```css
/* Light theme (default) */
:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card, --popover, --primary, --secondary, --muted, --accent...
  --border, --input, --ring, --radius...
  --sidebar-* variables
}

/* Dark theme */
.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  /* ... inverted colors */
}

/* Tailwind 4 theme mapping */
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  /* ... all color mappings */
  --radius-sm/md/lg/xl...
}

@custom-variant dark (&:is(.dark *));
```

### Required npm packages:
- `@radix-ui/react-popover`
- `@radix-ui/react-scroll-area`
- `class-variance-authority`
- `clsx`
- `tailwind-merge`
- `date-fns`
- `lucide-react`
- `tw-animate-css` (animations)

## 7. Risks & Questions
- [ ] Adapting Next.js `usePathname()` to Inertia.js `usePage()`
- [ ] Mock data vs real API - start with mock, add API later?
- [ ] Audio playback state management across components
- [ ] Mobile responsiveness - test on different screen sizes

## 8. Dependencies
- Related features: None (first feature)
- Blocked by: None
