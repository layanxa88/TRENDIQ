# Architecture — TREND

> Frontend architecture reference. Based on `src/App.tsx`, layout files, hooks, and component structure.

---

## Overview

TREND is a **client-side Single Page Application (SPA)** built with React 18 and TypeScript. There is no backend in the current implementation — all data is held in component state and all integrations (Asana, Slack) are simulated through UI.

The architecture is organized around three core ideas:

1. **Layout-based routing** — layouts inject persistent UI (sidebar, header, toasts) so pages stay focused on their own content
2. **Local component state** — each page manages its own state with React hooks; no global store
3. **Decoupled side effects** — toasts, animations, and micro-interactions are driven by CSS utilities and a custom event bus, not tightly coupled to page logic

---

## Routing Architecture

All routes live in a single file — `src/App.tsx` — using React Router v7 nested routes.

```
BrowserRouter
│
├── <Route element={<PublicLayout />}>     ← renders Header + Footer + Toaster
│   ├── /                LandingPage
│   ├── /login           LoginPage
│   ├── /register        RegisterPage
│   └── /setup           SetupPage
│
├── <Route element={<AppLayout />}>        ← renders Sidebar + Footer + Toaster
│   ├── /dashboard       DashboardPage
│   ├── /record          RecordPage
│   ├── /create-meeting  CreateMeetingPage
│   ├── /transcript      TranscriptDashboardPage
│   ├── /minutes-verified MinutesVerifiedPage
│   ├── /summary         MeetingSummaryPage
│   ├── /history         HistoryPage
│   ├── /settings        ProfileSettingsPage
│   ├── /settings/ai     AISettingsPage
│   ├── /settings/security SettingsPagesec
│   └── /roadmap         RoadmapPage
│
└── <Route path="*">    → <Navigate to="/" replace />
```

**Why this structure:**
- Pages never need to render their own header, sidebar, or footer
- Adding a new route only requires one line in `App.tsx`
- Layouts are swapped cleanly based on authentication context (public vs. app)

---

## Layout Layer

### `AppLayout.tsx`

The authenticated shell. Renders:
- A sticky top bar with a hamburger menu button
- A collapsible `Sidebar` (controlled by `sidebarOpen` state)
- `<Outlet />` — where the active page renders
- `Footer` component
- `Toaster` component (always mounted, listens for toast events)

Sidebar animation: `transition-all duration-300 ease-in-out` toggling Tailwind classes `w-60` ↔ `w-0 overflow-hidden`.

### `PublicLayout.tsx`

The unauthenticated shell. Renders:
- `Header` (logo + Log In / Sign Up links)
- `<Outlet />`
- `Footer`
- `Toaster`

### `Sidebar.tsx`

Left navigation panel inside `AppLayout`. Contains:
- TREND logo
- "Connected to Asana" status pill (green)
- `NavLink` items: Dashboard, History, Settings (active state: `text-green-600`)
- User card: name, plan label, Logout button (`useNavigate('/')`)

---

## Component Layer

Components are split into three categories by responsibility:

```
src/components/
├── shared/      ← used across both layouts (Header, Footer, Toaster, TrendLogoLight)
├── ui/          ← primitive, reusable atoms (Button, Badge, Card, WaveformIcon)
└── sections/    ← page-section composites for LandingPage (HeroSection, FeaturesSection)
```

**Design principle:** Pages compose from `ui/` primitives and `sections/` composites. Shared chrome (header, footer, toasts) lives in `shared/` and is mounted by layouts — never by pages directly.

---

## State Management

TREND uses **local React state only** via `useState` and `useRef`. There is no global store (no Redux, no Zustand, no Context in active use).

Each page owns its own state slice:

| Page | Key State |
|---|---|
| `RecordPage` | `isRecording`, `recordingTime`, `timerRef` |
| `TranscriptDashboardPage` | `aiTasks[]`, `selectionPopup` |
| `MeetingSummaryPage` | `expansionText/Draft`, `infrastructureText/Draft`, edit mode booleans |
| `HistoryPage` | `selectedMeetingId`, filter dropdown states |
| `CreateMeetingPage` | `selectedDate`, `attendees[]`, `aiEnabled` |
| `ProfileSettingsPage` | `fullName`, `email`, `profileImage` |
| `AISettingsPage` | `selectedSummaryStyle`, `taskComparisonEnabled` |

**Implication:** State does not persist between page navigations. Refreshing or navigating away resets the page state. Persistent state (e.g., user session, saved meetings) would require adding a state management library or backend integration.

---

## Toast Notification System

Toasts are implemented using a **browser CustomEvent bus** pattern, decoupling the trigger site from the renderer.

```
Any page/component
    │
    └── showToast('Message', 'success')
            │
            └── window.dispatchEvent(new CustomEvent('app:toast', { detail: {...} }))
                        │
                        ▼
               Toaster component (mounted in AppLayout / PublicLayout)
               listens: window.addEventListener('app:toast', handler)
               renders: fixed top-right toast stack
               auto-dismisses after 3500ms
```

**File:** `src/hooks/useToast.ts` — exports `showToast()`  
**File:** `src/components/shared/Toaster.tsx` — renders the toast UI

This pattern means any page can fire a toast with one function call, without importing a context or prop-drilling a callback.

---

## Micro-Interaction System

All micro-interactions are defined as **global CSS utility classes** in `src/styles/index.css`. They are applied via Tailwind-compatible class names directly in JSX.

| Class | Technique | Usage |
|---|---|---|
| `.btn-interactive` | CSS `transform: scale()` + `transition` | All primary action buttons |
| `.card-hover` | CSS `transform: translateY()` + `box-shadow` | Stat cards, meeting rows, upload zone |
| `.animate-fade-in-up` | `@keyframes` opacity + translateY | New AI task cards in TranscriptDashboardPage |
| `.animate-pulse-record` | `@keyframes` box-shadow glow ring | Recording indicator in RecordPage |
| `.toggle-track / .toggle-thumb` | CSS sibling selector + `transform` | Toggle switches in AI Settings |
| `.transcript-text::selection` | CSS `::selection` pseudo-element | Text selection highlight in transcript |

**Why CSS classes over inline styles or JS:**
- Zero runtime cost — no JS execution for hover/animation states
- Easy to apply consistently across many elements with one class name
- Tailwind-compatible — can coexist with utility classes in the same `className` string

---

## Data Flow — Transcript to Asana

The primary product workflow flows through four pages:

```
TranscriptDashboardPage (/transcript)
│
│  User selects transcript text
│  → handleMouseUp() captures selection + speaker + position
│  → selectionPopup state set → floating "Convert to Task" button shown
│  → handleConvertToTask() → new AITask pushed to aiTasks[]
│
│  User clicks "Approve & Sync to Asana"
│  → handleApproveSync() → filters aiTasks where included === true
│  → showToast(`${count} task(s) synced to Asana`)
│  → navigate('/minutes-verified')
│
MinutesVerifiedPage (/minutes-verified)
│  Static confirmation screen
│  → "View Meeting Minutes" → navigate('/summary')
│
MeetingSummaryPage (/summary)
│  AI-generated summary cards (editable inline)
│  Action items checklist
│  → "Approve & Go Home" → showToast + navigate('/')
```

In the current implementation, the Asana sync is **simulated** (no HTTP request is made). The `Axios` dependency is in place for the real API integration step.

---

## Styling Architecture

| Layer | Tool | Purpose |
|---|---|---|
| Utility classes | Tailwind CSS | Layout, spacing, color, typography — all in JSX |
| Global utilities | `src/styles/index.css` | Micro-interactions and animation keyframes |
| Inline SVG | `TrendLogoLight.tsx` | Logo variant for dark backgrounds |
| No CSS Modules | — | Not used; all styles are Tailwind or global classes |

Tailwind is configured in `tailwind.config.js` with content paths pointing to `./src/**/*.{ts,tsx}` to enable JIT purging of unused classes.

---

## Build Pipeline

```
src/main.tsx
    │
    └── Vite (vite.config.ts)
            ├── @vitejs/plugin-react  → Babel + React Fast Refresh
            ├── TypeScript            → tsc type checking
            └── PostCSS               → Tailwind CSS + Autoprefixer
                        │
                        ▼
                  dist/               ← production build output
                  index.html + assets (JS, CSS, SVG chunks)
```

Dev server: `npm run dev` → `http://localhost:5173` with HMR  
Production build: `npm run build` → optimized static files in `dist/`

---

## Future Architecture Considerations

| Need | Recommended Approach |
|---|---|
| Auth state persistence | React Context + `localStorage` or a backend session |
| Cross-page data sharing | Zustand (lightweight) or React Query (server state) |
| Real Asana sync | Axios instance in `src/services/asana.ts` using Asana REST API |
| Real transcription | WebSocket or streaming HTTP connection to a speech-to-text service |
| Testing | Vitest for unit tests, Playwright for E2E across the route tree |
| Dark mode | Tailwind `darkMode: 'class'` + toggle in `SettingsPagesec` wired to `<html>` class |

---

*Based on `src/App.tsx`, `src/layouts/`, `src/hooks/`, `src/components/`, and `src/styles/index.css`*
