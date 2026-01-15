# Record Page Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign Record page with real-time speech-to-text via STS Bridge WebSocket, improved UI, and SQLite persistence.

**Architecture:** Use existing VoiceRecordingContext for WebSocket integration. Create Entry model for persistence. Refactor RecordingInterface with new layout: transcription top, sphere center, buttons bottom corners.

**Tech Stack:** Rails 8.1, React 19, TypeScript, Inertia.js, STS Bridge (WebSocket), SQLite, Tailwind CSS, Lucide React icons.

---

## Task 1: Create Entry Migration

**Files:**
- Create: `db/migrate/20260115000000_create_entries.rb`

**Step 1: Generate migration**

Run:
```bash
bin/rails generate migration CreateEntries content:text
```

**Step 2: Edit migration to add NOT NULL constraint**

Edit generated file `db/migrate/*_create_entries.rb`:
```ruby
# frozen_string_literal: true

class CreateEntries < ActiveRecord::Migration[8.1]
  def change
    create_table :entries do |t|
      t.text :content, null: false

      t.timestamps
    end
  end
end
```

**Step 3: Run migration**

Run:
```bash
bin/rails db:migrate
```

Expected: Schema created with entries table.

**Step 4: Commit**

```bash
git add db/migrate/*_create_entries.rb db/schema.rb
git commit -m "feat: add entries table migration"
```

---

## Task 2: Create Entry Model

**Files:**
- Create: `app/models/entry.rb`
- Create: `test/models/entry_test.rb`
- Create: `test/fixtures/entries.yml`

**Step 1: Write failing test**

Create `test/models/entry_test.rb`:
```ruby
# frozen_string_literal: true

require "test_helper"

class EntryTest < ActiveSupport::TestCase
  test "valid entry with content" do
    entry = Entry.new(content: "Test content")
    assert entry.valid?
  end

  test "invalid entry without content" do
    entry = Entry.new(content: nil)
    assert_not entry.valid?
    assert_includes entry.errors[:content], "can't be blank"
  end

  test "invalid entry with empty content" do
    entry = Entry.new(content: "")
    assert_not entry.valid?
  end
end
```

**Step 2: Create fixtures**

Create `test/fixtures/entries.yml`:
```yaml
one:
  content: "First test entry content"
  created_at: <%= Time.current %>
  updated_at: <%= Time.current %>

two:
  content: "Second test entry content"
  created_at: <%= 1.day.ago %>
  updated_at: <%= 1.day.ago %>
```

**Step 3: Run test to verify it fails**

Run:
```bash
bin/rails test test/models/entry_test.rb
```

Expected: FAIL - Entry model not defined.

**Step 4: Create Entry model**

Create `app/models/entry.rb`:
```ruby
# frozen_string_literal: true

class Entry < ApplicationRecord
  validates :content, presence: true
end
```

**Step 5: Run test to verify it passes**

Run:
```bash
bin/rails test test/models/entry_test.rb
```

Expected: 3 tests, 0 failures.

**Step 6: Commit**

```bash
git add app/models/entry.rb test/models/entry_test.rb test/fixtures/entries.yml
git commit -m "feat: add Entry model with content validation"
```

---

## Task 3: Add EntriesController#create

**Files:**
- Modify: `app/controllers/entries_controller.rb`
- Modify: `config/routes.rb`
- Create: `test/controllers/entries_controller_test.rb`

**Step 1: Write failing test**

Create `test/controllers/entries_controller_test.rb`:
```ruby
# frozen_string_literal: true

require "test_helper"

class EntriesControllerTest < ActionDispatch::IntegrationTest
  test "create entry with valid content" do
    assert_difference("Entry.count", 1) do
      post entries_path, params: { content: "Test voice note content" }
    end

    assert_redirected_to root_path
  end

  test "create entry with empty content returns error" do
    assert_no_difference("Entry.count") do
      post entries_path, params: { content: "" }
    end

    assert_response :unprocessable_entity
  end

  test "show entry" do
    entry = entries(:one)
    get entry_path(entry)
    assert_response :success
  end
end
```

**Step 2: Run test to verify it fails**

Run:
```bash
bin/rails test test/controllers/entries_controller_test.rb
```

Expected: FAIL - No route matches [POST] "/entries".

**Step 3: Update routes**

Edit `config/routes.rb`, change line 7:
```ruby
resources :entries, only: [ :show, :create ]
```

**Step 4: Run test again**

Run:
```bash
bin/rails test test/controllers/entries_controller_test.rb
```

Expected: FAIL - create action not found.

**Step 5: Add create action**

Edit `app/controllers/entries_controller.rb`:
```ruby
# frozen_string_literal: true

class EntriesController < ApplicationController
  def show
    render inertia: "entries/show", props: {
      id: params[:id]
    }
  end

  def create
    @entry = Entry.new(content: params[:content])

    if @entry.save
      redirect_to root_path
    else
      render json: { errors: @entry.errors.full_messages }, status: :unprocessable_entity
    end
  end
end
```

**Step 6: Run test to verify it passes**

Run:
```bash
bin/rails test test/controllers/entries_controller_test.rb
```

Expected: 3 tests, 0 failures.

**Step 7: Commit**

```bash
git add app/controllers/entries_controller.rb config/routes.rb test/controllers/entries_controller_test.rb
git commit -m "feat: add EntriesController#create action"
```

---

## Task 4: Create ConnectionIndicator Component

**Files:**
- Create: `app/frontend/components/record/connection-indicator.tsx`

**Step 1: Create component**

Create `app/frontend/components/record/connection-indicator.tsx`:
```tsx
import { cn } from "@/lib/utils"

interface ConnectionIndicatorProps {
  isConnected: boolean
  className?: string
}

export function ConnectionIndicator({ isConnected, className }: ConnectionIndicatorProps) {
  return (
    <span
      className={cn(
        "inline-block w-2 h-2 rounded-full",
        isConnected ? "bg-green-500" : "bg-red-500",
        className
      )}
      aria-label={isConnected ? "Connected" : "Disconnected"}
    />
  )
}
```

**Step 2: Verify TypeScript**

Run:
```bash
npm run typecheck
```

Expected: No errors.

**Step 3: Commit**

```bash
git add app/frontend/components/record/connection-indicator.tsx
git commit -m "feat: add ConnectionIndicator component"
```

---

## Task 5: Create TranscriptionDisplay Component

**Files:**
- Create: `app/frontend/components/record/transcription-display.tsx`

**Step 1: Create component with fade-in animation**

Create `app/frontend/components/record/transcription-display.tsx`:
```tsx
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface TranscriptionDisplayProps {
  text: string
  className?: string
}

interface Word {
  id: number
  text: string
  isNew: boolean
}

export function TranscriptionDisplay({ text, className }: TranscriptionDisplayProps) {
  const [words, setWords] = useState<Word[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const wordIdRef = useRef(0)

  // Track words and animate new ones
  useEffect(() => {
    const newWords = text.split(/\s+/).filter(Boolean)

    setWords((prevWords) => {
      const prevTexts = prevWords.map((w) => w.text)
      const result: Word[] = []

      newWords.forEach((wordText, index) => {
        if (index < prevTexts.length && prevTexts[index] === wordText) {
          // Existing word - keep it, mark as not new
          result.push({ ...prevWords[index], isNew: false })
        } else if (index >= prevTexts.length) {
          // New word - add with isNew flag
          result.push({ id: wordIdRef.current++, text: wordText, isNew: true })
        } else {
          // Word changed - treat as new
          result.push({ id: wordIdRef.current++, text: wordText, isNew: true })
        }
      })

      return result
    })
  }, [text])

  // Mark words as not new after animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setWords((prev) => prev.map((w) => ({ ...w, isNew: false })))
    }, 300)
    return () => clearTimeout(timer)
  }, [words.length])

  // Auto-scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [words])

  if (!text.trim()) {
    return (
      <div className={cn("text-muted-foreground text-center", className)}>
        <p className="text-lg">Начните говорить...</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "overflow-hidden text-2xl font-medium leading-relaxed",
        className
      )}
    >
      <p className="text-foreground">
        {words.map((word) => (
          <span
            key={word.id}
            className={cn(
              "inline-block mr-2 transition-opacity duration-300",
              word.isNew ? "animate-fade-in" : "opacity-100"
            )}
          >
            {word.text}
          </span>
        ))}
      </p>
    </div>
  )
}
```

**Step 2: Add fade-in animation to Tailwind**

Edit `app/frontend/entrypoints/application.css`, add at the end:
```css
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out forwards;
}
```

**Step 3: Verify TypeScript**

Run:
```bash
npm run typecheck
```

Expected: No errors.

**Step 4: Commit**

```bash
git add app/frontend/components/record/transcription-display.tsx app/frontend/entrypoints/application.css
git commit -m "feat: add TranscriptionDisplay component with fade-in animation"
```

---

## Task 6: Refactor RecordingInterface

**Files:**
- Modify: `app/frontend/components/record/recording-interface.tsx`

**Step 1: Rewrite RecordingInterface**

Replace entire content of `app/frontend/components/record/recording-interface.tsx`:
```tsx
import { useState, useEffect, useCallback } from "react"
import { router } from "@inertiajs/react"
import { cn } from "@/lib/utils"
import { formatDuration } from "@/lib/mock-data"
import { X, Check } from "lucide-react"
import { useVoiceRecording } from "@/lib/voice-recording-context"
import { ConnectionIndicator } from "./connection-indicator"
import { TranscriptionDisplay } from "./transcription-display"

export function RecordingInterface() {
  const {
    isRecording,
    isConnected,
    startRecording,
    stopRecording,
    transcribedText,
    clearTranscribedText,
  } = useVoiceRecording()

  const [seconds, setSeconds] = useState(0)
  const [audioLevel, setAudioLevel] = useState(0)
  const [isSaving, setIsSaving] = useState(false)

  // Start recording automatically on mount
  useEffect(() => {
    const timer = setTimeout(() => startRecording(), 300)
    return () => clearTimeout(timer)
  }, [startRecording])

  // Timer
  useEffect(() => {
    if (!isRecording) return
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(interval)
  }, [isRecording])

  // Simulate audio level changes (will be replaced with real audio analysis)
  useEffect(() => {
    if (!isRecording) return
    const interval = setInterval(() => {
      setAudioLevel(Math.random() * 0.8 + 0.2)
    }, 100)
    return () => clearInterval(interval)
  }, [isRecording])

  const handleCancel = useCallback(() => {
    stopRecording()
    clearTranscribedText()
    router.visit("/")
  }, [stopRecording, clearTranscribedText])

  const handleSave = useCallback(async () => {
    if (!transcribedText.trim() || isSaving) return

    setIsSaving(true)
    stopRecording()

    router.post(
      "/entries",
      { content: transcribedText },
      {
        onError: (errors) => {
          console.error("Save failed:", errors)
          setIsSaving(false)
          alert("Failed to save entry. Please try again.")
        },
      }
    )
  }, [transcribedText, isSaving, stopRecording])

  const canSave = transcribedText.trim().length > 0 && !isSaving

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Header: Timer + Connection Indicator */}
      <div className="flex items-center justify-center gap-2 pt-8">
        <ConnectionIndicator isConnected={isConnected} />
        <span className="text-sm text-muted-foreground font-mono">
          {formatDuration(seconds)}
        </span>
      </div>

      {/* Transcription Display - Upper Third */}
      <div className="flex-1 max-h-[33vh] px-8 pt-8 overflow-hidden">
        <TranscriptionDisplay text={transcribedText} className="h-full" />
      </div>

      {/* Pulsing Sphere Visualization - Center */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-48 h-48 flex items-center justify-center">
          {/* Outer rings */}
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={cn(
                "absolute rounded-full border border-primary/20",
                "transition-all duration-300 ease-out"
              )}
              style={{
                width: `${100 + i * 40 + audioLevel * 30}%`,
                height: `${100 + i * 40 + audioLevel * 30}%`,
                opacity: isRecording ? 0.5 - i * 0.15 : 0,
                transform: `scale(${1 + audioLevel * 0.1 * (3 - i)})`,
              }}
            />
          ))}

          {/* Core sphere */}
          <div
            className={cn(
              "w-32 h-32 rounded-full bg-primary/80",
              "flex items-center justify-center",
              "transition-all duration-150 ease-out",
              "shadow-lg shadow-primary/30"
            )}
            style={{
              transform: isRecording
                ? `scale(${1 + audioLevel * 0.15})`
                : "scale(0.9)",
            }}
          >
            <WaveformIcon
              className="w-12 h-12 text-primary-foreground"
              level={audioLevel}
            />
          </div>
        </div>
      </div>

      {/* Bottom Buttons */}
      <div className="flex items-center justify-between px-12 pb-12">
        {/* Cancel Button - Left */}
        <button
          onClick={handleCancel}
          className={cn(
            "w-14 h-14 rounded-full",
            "bg-muted text-muted-foreground",
            "flex items-center justify-center",
            "hover:bg-muted/80 hover:scale-105 active:scale-95",
            "transition-all duration-200"
          )}
          aria-label="Cancel"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Save Button - Right */}
        <button
          onClick={handleSave}
          disabled={!canSave}
          className={cn(
            "w-14 h-14 rounded-full",
            "bg-primary text-primary-foreground",
            "flex items-center justify-center",
            "hover:bg-primary/90 hover:scale-105 active:scale-95",
            "transition-all duration-200",
            "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          )}
          aria-label="Save"
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          ) : (
            <Check className="w-6 h-6" />
          )}
        </button>
      </div>
    </div>
  )
}

function WaveformIcon({
  className,
  level,
}: {
  className?: string
  level: number
}) {
  const bars = [0.3, 0.6, 1, 0.7, 0.4]

  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      {bars.map((height, i) => {
        const baseHeight = height * 12
        const animatedHeight = baseHeight * (0.5 + level * 0.5)
        const y = 12 - animatedHeight / 2
        return (
          <rect
            key={i}
            x={2 + i * 4.5}
            y={y}
            width={2.5}
            height={animatedHeight}
            rx={1.25}
          />
        )
      })}
    </svg>
  )
}
```

**Step 2: Verify TypeScript**

Run:
```bash
npm run typecheck
```

Expected: No errors.

**Step 3: Commit**

```bash
git add app/frontend/components/record/recording-interface.tsx
git commit -m "feat: refactor RecordingInterface with new layout and WebSocket integration"
```

---

## Task 7: Wrap RecordPage with VoiceRecordingProvider

**Files:**
- Modify: `app/frontend/pages/record/index.tsx`

**Step 1: Update RecordPage**

Replace content of `app/frontend/pages/record/index.tsx`:
```tsx
import type { ReactNode } from "react"
import { Head } from "@inertiajs/react"
import { VoiceRecordingProvider } from "@/lib/voice-recording-context"
import { RecordingInterface } from "@/components/record/recording-interface"

export default function RecordPage() {
  return (
    <VoiceRecordingProvider>
      <Head title="Record — MindStream" />
      <RecordingInterface />
    </VoiceRecordingProvider>
  )
}

// Override layout - Record page should not have the shell
RecordPage.layout = (page: ReactNode) => page
```

**Step 2: Verify TypeScript**

Run:
```bash
npm run typecheck
```

Expected: No errors.

**Step 3: Commit**

```bash
git add app/frontend/pages/record/index.tsx
git commit -m "feat: wrap RecordPage with VoiceRecordingProvider"
```

---

## Task 8: Manual Integration Test

**Steps:**

1. Start dev server:
```bash
make dev
```

2. Open browser at `http://localhost:3001/record`

3. Verify checklist:
- [ ] Connection indicator shows (green if WebSocket connected, red otherwise)
- [ ] Timer counts up
- [ ] Pulsing sphere animation works
- [ ] Speech is transcribed and appears with fade-in animation
- [ ] Text auto-scrolls when long
- [ ] Cancel button returns to home without saving
- [ ] Save button is disabled when no text
- [ ] Save button creates entry and redirects to home

4. Verify entry saved:
```bash
bin/rails console
Entry.last
```

**Step 4: Final commit (if any fixes needed)**

```bash
git add -A
git commit -m "fix: integration test fixes"
```

---

## Task 9: Bump Version

**Files:**
- Check: `package.json` or version file location

**Step 1: Ask user about version bump**

Current version: 0.2.0. Suggest bumping to 0.3.0 (new feature).

**Step 2: Update version and commit**

```bash
git add <version-file>
git commit -m "chore: bump version to 0.3.0"
```

---

## Summary

| Task | Description | Est. Time |
|------|-------------|-----------|
| 1 | Create Entry migration | 2 min |
| 2 | Create Entry model with tests | 5 min |
| 3 | Add EntriesController#create with tests | 5 min |
| 4 | Create ConnectionIndicator component | 3 min |
| 5 | Create TranscriptionDisplay component | 5 min |
| 6 | Refactor RecordingInterface | 5 min |
| 7 | Wrap RecordPage with provider | 2 min |
| 8 | Manual integration test | 5 min |
| 9 | Bump version | 1 min |

**Total: ~33 minutes**
