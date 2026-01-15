# Record Page Redesign

## Overview

Redesign of the Record page to integrate real-time speech-to-text via STS Bridge WebSocket, with improved UI/UX and persistence to SQLite.

## Requirements

- Connect to WebSocket using existing STS Bridge integration
- Replace "Stop" button with "Save" button
- Add "Cancel" button (icon only, bottom left)
- Show connection status indicator (green/red dot)
- Display transcribed text in upper third of screen with fade-in animation
- Auto-scroll text without visible scrollbar
- Save entry to database (content + timestamps)

## Architecture

### Changed Files
- `app/frontend/pages/record/index.tsx` — wrap with VoiceRecordingProvider
- `app/frontend/components/record/recording-interface.tsx` — full rewrite

### New Files

**Frontend:**
- `app/frontend/components/record/transcription-display.tsx` — text display with fade-in animation
- `app/frontend/components/record/connection-indicator.tsx` — status dot component

**Backend:**
- `app/models/entry.rb` — Entry model
- `app/controllers/entries_controller.rb` — add create action
- `db/migrate/XXXXXX_create_entries.rb` — migration

### Data Flow

```
[Microphone] → useVAD → sendAudio → WebSocket → STS Bridge
                                       ↓
[UI text] ← transcribedText ← onEvent ← WebSocket
                                       ↓
[Save] → POST /entries → Entry.create → redirect /
```

## UI Layout

```
┌────────────────────────────────────┐
│         ● 00:12                    │  ← timer + connection indicator
│                                    │
│   "Transcribed text appears       │  ← transcription area
│    here with fade-in..."          │     (upper third)
│                                    │
│                                    │
│          ◉ pulse                   │  ← sphere visualization
│                                    │     (center)
│                                    │
│   (✕)                      (✓)    │  ← buttons
│                                    │     (bottom, edges)
└────────────────────────────────────┘
```

### Connection Indicator
- Green dot: `connectionStatus === "connected"`
- Red dot: everything else (disconnected, error)

### Buttons
- **Cancel** (left): round ~48px, X icon, no label
- **Save** (right): round ~48px, ✓ icon, no label

### Text Animation
- New words fade in: `opacity: 0 → 1` over ~300ms
- Auto-scroll: `overflow: hidden`, scroll to bottom of container

## Data Model

### Migration

```ruby
create_table :entries do |t|
  t.text :content, null: false
  t.timestamps
end
```

### Model

```ruby
class Entry < ApplicationRecord
  validates :content, presence: true
end
```

### Controller

```ruby
def create
  @entry = Entry.create!(content: params[:content])
  redirect_to root_path
end
```

### Frontend Call

```typescript
router.post('/entries', { content: transcribedText })
```

## Error Handling

| Situation | Behavior |
|-----------|----------|
| WebSocket not connected | Red dot, recording still works locally, error on save |
| Empty text on save | Save button disabled |
| Connection lost during recording | Dot turns red, accumulated text preserved |
| Cancel click | No confirmation — immediate `router.visit('/')` |
| Server save error | Show toast/alert with error |

### Save Button State
- `disabled` if `!transcribedText.trim()` or `isSaving`
- Show spinner while saving

### Page Exit
- No confirmation dialog — data loss is expected behavior for "Cancel"

## Testing

### Backend (Rails tests)
- `EntriesControllerTest#test_create` — entry creation, redirect
- `EntryTest` — validates presence of content

### Frontend (manual/E2E)
- Page open → automatic WebSocket connection
- Indicator changes color on connect/disconnect
- Text appears with fade-in animation
- Auto-scroll on long text
- Save button disabled when text empty
- Cancel → return to home without saving
- Save → POST, redirect, record in DB

### Out of Scope
- Real microphone integration (browser-dependent)
- STS Bridge WebSocket (tested separately)
