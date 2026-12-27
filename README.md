# Choppy

An expressive, voice-first frontend UI for reminders and money tracking—built with **Next.js**, **React**, **Tailwind CSS**, and **Motion (`framer-motion`)** from the **Choppy App Design** Figma file.

> **Status:** Frontend prototype with all 27 Figma screens and interactive UI states. No backend is connected yet.

## Features

- **Animated SVG Eyes (`components/ChoppyEyes.jsx`)**
  - Two inline `#0759f5` SVG eyes inside a fixed `200×90` frame so nothing else shifts.
  - Four separate GPU-composited (`transform`/`opacity`) animation layers:
    1. **Glance** (idle only): jumps left (`-22px`), center (`0`), right (`+19px`) in `83ms`.
    2. **Reaction**: Happy double hop, Listening perk & breathe loop, Angry puff & shake (`9, 9, 7, 7, 3px`).
    3. **Blink** (idle only): `33ms` close (`scaleY: 0, scaleX: 1.23`), `70ms` open, 50% double-blink chance, random `1.5–4s` interval.
    4. **Shape**: smooth mood transitions (`300ms`, `cubic-bezier(0.3, 1.3, 0.5, 1)`).
  - Accessible `"Poke Choppy"` button and full `prefers-reduced-motion` support.
- **27 Figma Screens & States (`lib/screens.js`)**
  - Interactive **Screen Explorer** panel lets you jump directly to any screen (core voice/chat states, voice transitions, errors, slide-up panel states, and small-phone `320 × 568` layout) alongside its design note.
- **Live Interactive Flows**
  - Tap/poke the eyes to trigger the Angry reaction.
  - Tap the mic pill (`65.6%` centered) to cycle through `Getting ready…` → `Listening` (animated waveform + cancel button) → `Working out what you said…` → `Thinking…` → reply / `Saved` Undo toast.
  - Switch to **type instead** with an auto-growing composer (`≥16px` font, `visualViewport`-aware).
  - Drag up (or click/press Enter) on the bottom handle to open the **Reminders & Money** panel.
  - Mark reminders done, remove items with a `3s` confirmation pill (pauses on focus), and restore with a `6s` Undo toast.

## Project Structure

```text
app/
  globals.css          # Design tokens (colors, focus rings, scrollbars, skeleton pulse)
  layout.js            # Root metadata, black viewport, system-ui setup
  page.js              # Entry page rendering <ChoppyApp />
components/
  ChoppyApp.jsx        # Main shell, state orchestration, Screen Explorer (1–27)
  ChoppyEyes.jsx       # Two animated SVG eyes with 4 Motion layers
  ChatStream.jsx       # Bubble-free chat log, day lines, top fade, inline actions
  MicButton.jsx        # Centered 65.6% mic pill, waveform, slide-out cancel button
  Composer.jsx         # Typing mode input with back-to-voice button
  UndoToast.jsx        # 6s toast with focus-paused timer
  PanelOpener.jsx      # Slide-up / click / keyboard handle
  OverviewPanel.jsx    # Draggable bottom sheet (Reminders, Money, Notifications)
lib/
  screens.js           # Definitions & copy for all 27 Figma screens
public/assets/         # Local SVG assets exported from Figma
```

## Routes

- `/` — **Production app:** clean, mobile-first Choppy interface (full-bleed on phones, centered `393 × 852` frame on desktop) with no dev chrome.
- `/demo` — **Screen Explorer:** side-by-side preview of all **27 Figma screens and states** with design notes.

## Getting Started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) for the app or [http://localhost:3000/demo](http://localhost:3000/demo) for the 27-screen explorer.

### Build & Lint

```bash
pnpm run build
pnpm run lint
```

## Accessibility

- Minimum `44 × 44px` tap targets on all interactive controls.
- `3px` `#0759f5` focus ring with `3px` offset.
- Screen-reader announcements via `aria-live="polite"`; Escape closes the panel and returns focus to the opener.
- Honors `prefers-reduced-motion` across all animations and loading skeletons.

## Contributing & Tracking

This project is open source under the [MIT License](LICENSE). Track planned backend endpoints (`GET /api/me`, `POST /api/messages`, `POST /api/messages/audio`, `GET /api/messages`, `GET /api/overview`, `DELETE /api/items/{id}`, plus Undo-after-save and mark-done support) and open issues or pull requests on the repository.
