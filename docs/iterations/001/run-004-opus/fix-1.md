# Fix: 001 / run-004 / fix-1

## Context

| Field | Value |
|-------|-------|
| Feature | 001-feat-home-stream-page |
| Run | run-004 |
| Branch | 001-run-004-opus |
| Executor | opus |
| Fix attempt | 1 of 5 |
| Started | 2026-01-07 19:11:00 |
| Finished | 2026-01-07 19:20:14 |
| Duration | 8m 49s |
| Status | ✅ Resolved |
| Outcome | PASS |

## Target Error

**Command:** `make typecheck`
**Exit code:** 2

```
app/frontend/components/features/stream/calendar-picker.tsx(25,35): error TS2322: Type '"icon"' is not assignable to type '"sm" | "md" | "lg" | null | undefined'.
app/frontend/components/features/stream/stream-header.tsx(17,33): error TS2322: Type '"icon"' is not assignable to type '"sm" | "md" | "lg" | null | undefined'.
app/frontend/components/layout/app-shell.tsx(1,8): error TS6133: 'React' is declared but its value is never read.
app/frontend/components/ui/calendar.tsx(63,9): error TS2353: Object literal may only specify known properties, and 'IconLeft' does not exist in type 'Partial<CustomComponents>'.
app/frontend/components/ui/calendar.tsx(63,20): error TS6133: 'props' is declared but its value is never read.
app/frontend/components/ui/calendar.tsx(64,21): error TS6133: 'props' is declared but its value is never read.
app/frontend/lib/playback-context.tsx(1,8): error TS6133: 'React' is declared but its value is never read.
app/frontend/pages/home/index.tsx(13,10): error TS6133: 'isCalendarOpen' is declared but its value is never read.
```

## Analysis

### Root Cause

Multiple TypeScript errors:
1. **Button size prop**: `size="icon"` is not valid - button only accepts `"sm" | "md" | "lg"`
2. **Unused imports**: React imported but not used in some files
3. **React-day-picker API mismatch**: `IconLeft`/`IconRight` don't match actual component API
4. **Unused variables**: Several variables declared but not used

### Why It Happened
Blueprint generated components didn't match the actual component library APIs (button sizes, calendar customization interface).

## Solution

### Changes Made

**File: app/frontend/components/features/stream/calendar-picker.tsx**
- Change `size="icon"` to `size="sm"` on Button components (lines 25, 31)

**File: app/frontend/components/features/stream/stream-header.tsx**
- Change `size="icon"` to `size="sm"` on Button components (lines 17, 23)

**File: app/frontend/components/layout/app-shell.tsx**
- Remove unused React import

**File: app/frontend/components/ui/calendar.tsx**
- Fix calendar customization: remove non-existent `IconLeft`, `IconRight`, fix `Chevron` component registration
- Remove unused `props` parameters

**File: app/frontend/lib/playback-context.tsx**
- Remove unused React import

**File: app/frontend/pages/home/index.tsx**
- Remove unused `isCalendarOpen` variable

## Verification After Fix

```
npm install
added 194 packages, and audited 195 packages in 3s

npm run check (via make typecheck)
> check
> tsc -p tsconfig.app.json && tsc -p tsconfig.node.json
(no errors)
```

**Target error:** ✅ Resolved
**Outcome:** PASS
**New error:** None

## Lesson Learned

> Component library version constraints must match actual npm registry versions. Button component size variants are limited to specific values (sm, md, lg) - custom sizes like 'icon' require custom variants or size props. react-day-picker components API (Chevron vs IconLeft/IconRight) differs based on library version.

**Category:** Component API Integration
