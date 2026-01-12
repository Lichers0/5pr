# Specification: 001-feat-home-stream-page

> Based on draft: [001-feat-home-stream-page.md](../01_backlog/001-feat-home-stream-page.md)

## Brainstorm Summary

*Direct specification without brainstorm session*

## Technical Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Backend | Ruby on Rails | 8.1.1 |
| Frontend | React | 19.2 |
| Frontend Framework | Inertia.js | 2.3.4 |
| Build Tool | Vite | 7.3.0 |
| CSS | Tailwind CSS | 4.1.18 |
| Language (Frontend) | TypeScript | 5.9.3 |
| UI Library | Shadcn/ui (Radix primitives) | — |
| Icons | Lucide React | — |

## Data Layer

### Database Changes

**No database changes required** — feature uses mock data. API integration is separate feature.

### Model Changes

N/A for this feature.

### TypeScript Types

Create `app/frontend/types/entry.ts`:

| Type | Fields | Description |
|------|--------|-------------|
| `Entry` | id, title, preview, fullText, structuredText, rawText, audioUrl?, duration, createdAt, tags, mood, summary | Voice entry data structure |
| `Mood` | "positive" \| "neutral" \| "negative" | Entry mood indicator |

## Logic Layer

### Controllers/Handlers

| Endpoint | Method | Controller | Purpose |
|----------|--------|------------|---------|
| `/` | GET | `HomeController#index` | Render stream page via Inertia |

**HomeController implementation:**
```ruby
class HomeController < InertiaController
  def index
    render inertia: "home/index", props: {
      entries: [] # Mock data in frontend for now
    }
  end
end
```

### Routes Update

```ruby
# config/routes.rb
root "home#index"
```

### Services

N/A — logic lives in React components with mock data.

## Interface Layer

### API Contracts

**Props passed to Home page:**

```typescript
interface HomePageProps {
  entries: Entry[] // Empty for now, mock data in frontend
}
```

### React Components

#### Directory Structure

```
app/frontend/
├── components/
│   ├── ui/                           # Shadcn/ui base components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── calendar.tsx
│   │   ├── popover.tsx
│   │   └── scroll-area.tsx
│   ├── layout/                       # App layout components
│   │   ├── app-shell.tsx
│   │   ├── bottom-nav.tsx
│   │   └── floating-record-button.tsx
│   └── features/
│       └── stream/                   # Stream feature components
│           ├── entry-timeline.tsx
│           ├── entry-card.tsx
│           ├── stream-header.tsx
│           └── calendar-picker.tsx
├── lib/
│   ├── utils.ts                      # cn() utility
│   ├── mock-data.ts                  # Mock entries + helpers
│   └── playback-context.tsx          # Audio playback state
├── pages/
│   └── home/
│       └── index.tsx                 # Home page component
└── types/
    └── entry.ts                      # Entry type definitions
```

#### Component Hierarchy

```
Home/index.tsx
└── AppShell
    ├── BottomNav (mobile/desktop)
    ├── FloatingRecordButton
    └── EntryTimeline
        ├── StreamHeader (with desktop calendar)
        └── EntryCard[] (grouped by date)
            └── CalendarPicker (mobile FAB)
```

#### Key Components Adaptation

| Source (Next.js) | Target (Inertia) | Changes Required |
|-----------------|------------------|------------------|
| `usePathname()` | `usePage().url` | Import from @inertiajs/react |
| `Link` (next/link) | `Link` (@inertiajs/react) | Change import |
| `"use client"` | Remove | Not needed in Inertia |

### CSS / Styling

#### Theme Variables

Copy from `inbox_sources/.../styles/globals.css` to `app/frontend/entrypoints/application.css`:

1. **CSS Custom Properties** (`:root` and `.dark`)
   - All color tokens (background, foreground, card, primary, etc.)
   - Sidebar colors
   - Chart colors
   - Border radius

2. **Tailwind 4 Theme Mapping** (`@theme inline`)
   - `--color-*` mappings
   - `--radius-*` mappings
   - Font families

3. **Base Layer Styles**
   - Border and outline defaults
   - Body background/foreground

4. **Animation Library**
   - `@import 'tw-animate-css'`

#### Required npm Packages

| Package | Purpose |
|---------|---------|
| `@radix-ui/react-slot` | Button asChild support |
| `@radix-ui/react-popover` | Popover component |
| `@radix-ui/react-scroll-area` | Scroll area component |
| `class-variance-authority` | Component variants (cva) |
| `clsx` | Conditional classes |
| `tailwind-merge` | Merge Tailwind classes |
| `date-fns` | Date formatting (optional, can use native) |
| `lucide-react` | Icons |
| `tw-animate-css` | Animation utilities |

## Side Effects

- None for this feature

## Edge Cases

| Scenario | Handling |
|----------|----------|
| No entries | Show empty state (not implemented in mock) |
| Long entry preview | Truncate with `line-clamp-2` |
| Calendar date selection | Filter mock entries by date range |
| Scroll behavior | Header hides on scroll down, shows on scroll up |
| Mobile vs Desktop | Responsive layout with different nav positions |

## Testing Strategy

| Test Type | What to verify |
|-----------|----------------|
| E2E / Integration | Page loads, entries display, calendar opens |
| Unit (Components) | EntryCard renders correctly, StreamHeader scroll behavior |
| Visual | Responsive layout, dark/light theme |

## Implementation Order

1. **Setup phase:**
   - Install npm packages
   - Add CSS theme variables to application.css
   - Create `lib/utils.ts` (cn function)

2. **UI Components phase:**
   - Copy Shadcn/ui components (button, card, etc.)
   - Adapt imports to project structure

3. **Feature Components phase:**
   - Create `lib/mock-data.ts`
   - Create `lib/playback-context.tsx`
   - Create stream components (adapt Next.js → Inertia)

4. **Layout phase:**
   - Create `components/layout/app-shell.tsx`
   - Create `components/layout/bottom-nav.tsx`
   - Create `components/layout/floating-record-button.tsx`

5. **Page phase:**
   - Create `HomeController`
   - Update routes
   - Create `pages/home/index.tsx`

6. **Polish phase:**
   - Test responsive layout
   - Verify theme switching
   - Check scroll behaviors

## Execute Config

- Agent: claude
- Model: opus
- Parallel: 1
