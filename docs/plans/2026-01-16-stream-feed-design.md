# Stream Feed Design

## Overview

Main page displaying user entries with grouping by date presets and infinite scroll.

## Data Model

### Entry Table (migration)

| Field | Type | Description |
|-------|------|-------------|
| `content` | text | Full entry text (exists) |
| `title` | string | AI-generated title, editable |
| `tags` | json | Array of tags `["Product", "Ideas"]`, AI-generated, editable |
| `sentiment` | string | Emotion: `positive`, `neutral`, `negative`, AI-generated, editable |

### AI Processing

- On entry creation: background job analyzes `content`
- Fills `title`, `tags`, `sentiment` automatically
- User can edit any AI-generated field

## API

### GET /api/entries

**Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Page number |
| `per_page` | integer | 20 | Entries per page |
| `start_date` | date | null | Period start (optional) |
| `end_date` | date | null | Period end (optional) |

**Response:**
```json
{
  "entries": [
    {
      "id": 1,
      "title": "New project idea",
      "content": "Today in the shower...",
      "tags": ["Product", "Ideas"],
      "sentiment": "positive",
      "created_at": "2026-01-16T17:37:00Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "total_pages": 5,
    "total_count": 87,
    "has_next_page": true
  }
}
```

**Sorting:** `created_at DESC` (newest first)

## Frontend Components

### Component Hierarchy

```
StreamPage
├── StreamHeader
│   ├── Greeting ("Good evening", "January 16")
│   └── PeriodPicker (calendar button + popup)
├── EntryFeed
│   ├── EntryGroup (label: "Today")
│   │   └── EntryCard[]
│   ├── EntryGroup (label: "Yesterday")
│   │   └── EntryCard[]
│   └── ... (other groups)
└── LoadMoreTrigger (intersection observer)
```

### Components

| Component | Responsibility |
|-----------|----------------|
| `StreamHeader` | Greeting + period picker |
| `PeriodPicker` | Calendar popup, date range selection |
| `EntryFeed` | Groups entries by presets/dates |
| `EntryGroup` | Section with label and entry cards |
| `EntryCard` | Entry card: title, preview, time, tags, sentiment |
| `LoadMoreTrigger` | Infinite scroll trigger |

## Grouping Logic

### Preset Keys

```typescript
type PresetKey =
  | 'today'
  | 'yesterday'
  | 'thisWeek'
  | 'lastWeek'
  | 'thisMonth'
  | 'lastMonth'
  | 'thisYear'
  | 'earlier';
```

### Labels (Russian)

| Key | Label |
|-----|-------|
| `today` | Сегодня |
| `yesterday` | Вчера |
| `thisWeek` | На этой неделе |
| `lastWeek` | На прошлой неделе |
| `thisMonth` | В этом месяце |
| `lastMonth` | В прошлом месяце |
| `thisYear` | В этом году |
| `earlier` | Ранее |

### Rules

- Week starts on Monday
- Groups shown only if they have entries
- Fixed order (top to bottom as in table)
- Custom period: group by specific dates ("January 16", "January 15", ...)

## EntryCard

### Layout

```
┌─────────────────────────────────────────────────┐
│ New project idea                                │
│                                                 │
│ Today in the shower I had a thought about how   │
│ to improve the voice notes recording process... │
│                                                 │
│ 17:37    [Product] [Ideas]                  ●  │
└─────────────────────────────────────────────────┘
```

### Time Format

| When created | Format | Example |
|--------------|--------|---------|
| Today | HH:mm | 17:37 |
| Other days | D MMM, HH:mm | 15 Jan, 17:37 |

### Sentiment Colors

| Value | Color |
|-------|-------|
| `positive` | Green (#22c55e) |
| `neutral` | Yellow (#eab308) |
| `negative` | Red (#ef4444) |

### Interaction

- Click card → navigate to `/entries/:id`

## PeriodPicker

### Button States

| State | Display |
|-------|---------|
| No filter | "Select period" with calendar icon |
| With filter | "Jan 15–20" with reset (×) button |

### Calendar

- Date range selection (start_date — end_date)
- Can select single day (start = end)
- "Apply" and "Reset" buttons

### Behavior

| State | Grouping |
|-------|----------|
| No filter | By presets (Today, Yesterday, etc.) |
| With filter | By specific dates |

## Infinite Scroll

### States

| State | UI |
|-------|-----|
| Loading | Spinner below last card |
| Has more | Trigger active, waiting |
| All loaded | "All entries loaded" text |
| Error | "Try again" button |

### Logic

1. User scrolls down
2. LoadMoreTrigger enters viewport
3. Check: `has_next_page === true`?
4. Yes → fetch next page
5. Append entries to existing list
6. Re-group by presets/dates

### On Period Change

- Reset entries list
- Load from page=1

## StreamHeader

### Greeting by Time

| Hours | Text |
|-------|------|
| 5:00–11:59 | Доброе утро |
| 12:00–17:59 | Добрый день |
| 18:00–22:59 | Добрый вечер |
| 23:00–4:59 | Доброй ночи |

### Date Format

- "16 января" (day + month in genitive case)
- Shows current date

### Layout

```
┌─────────────────────────────────────────────────┐
│ Добрый вечер                [📅 Выбрать период] │
│ 16 января                                       │
└─────────────────────────────────────────────────┘
```
