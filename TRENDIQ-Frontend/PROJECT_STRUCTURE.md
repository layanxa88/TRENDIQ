# Project Structure — TREND

> Folder and file reference based on the actual codebase. All paths are relative to the project root.

---

## Root

```
figma-integration/
├── index.html               # HTML shell — loads src/main.tsx
├── vite.config.ts           # Vite + React plugin configuration
├── tailwind.config.js       # Tailwind content paths and theme config
├── postcss.config.js        # PostCSS pipeline (Tailwind + Autoprefixer)
├── tsconfig.json            # TypeScript config for src/
├── package.json             # Dependencies and npm scripts
├── README.md                # Project overview and setup guide
├── ARCHITECTURE.md          # Frontend architecture reference
├── PROJECT_STRUCTURE.md     # This file
├── USER_FLOW.md             # End-to-end user navigation flow
├── ROUTES_REFERENCE.md      # Route table and navigation reference
└── src/                     # All application source code
```

---

## `src/`

```
src/
├── main.tsx                 # ReactDOM.createRoot entry point
├── App.tsx                  # All route definitions (BrowserRouter + Routes)
├── vite-env.d.ts            # Vite ImportMeta type declarations
├── assets/
├── styles/
├── hooks/
├── contexts/
├── layouts/
├── components/
└── pages/
```

### `src/main.tsx`
Bootstraps the React application. Calls `ReactDOM.createRoot().render(<App />)` and imports `src/styles/index.css`.

### `src/App.tsx`
The single source of truth for all routing. Uses React Router v7 nested routes to assign pages to one of two layouts:
- `PublicLayout` — unauthenticated routes
- `AppLayout` — authenticated routes with sidebar

---

## `src/assets/`

| File | Used In |
|---|---|
| `Container.svg` | Primary TREND brand logo — `Header`, `Sidebar`, `CreateMeetingPage`, `MeetingSummaryPage`, `RoadmapPage` |

---

## `src/styles/`

| File | Purpose |
|---|---|
| `index.css` | Tailwind `@base/@components/@utilities` directives plus global micro-interaction CSS classes |

### Global CSS Utility Classes

| Class | Behavior |
|---|---|
| `.btn-interactive` | `scale(1.02)` hover / `scale(0.98)` active, 200ms — all primary buttons |
| `.card-hover` | `translateY(-2px)` + shadow lift on hover, 200ms — stat cards, meeting rows |
| `.animate-fade-in-up` | Fade + slide up over 250ms — new AI task cards in TranscriptDashboardPage |
| `.animate-pulse-record` | Red glow ring keyframe pulse — recording indicator in RecordPage |
| `.toggle-track / .toggle-thumb` | Pure-CSS animated toggle switch, 200ms thumb slide |
| `.transcript-text::selection` | Green-tinted text selection (`rgba(34,197,94,0.25)`) in transcript |
| `input/textarea/select :focus` | Green border + soft ring glow on all form inputs globally |
| `.page-enter` | Fade-in on page mount transitions |

---

## `src/hooks/`

| File | Export | Purpose |
|---|---|---|
| `useToast.ts` | `showToast(message, type?)` | Fires a `CustomEvent('app:toast')` on `window`. Decouples toast triggering from the Toaster component. |
| `useMediaQuery.ts` | `useMediaQuery(query)` | Returns `boolean` for a given CSS media query string. |
| `useScrollPosition.ts` | `useScrollPosition()` | Returns current `window.scrollY` value, updates on scroll. |

---

## `src/contexts/`

Present in the project structure. Reserved for React Context providers (auth, theme, etc.) in future development. Currently unused.

---

## `src/layouts/`

Layout components are rendered by React Router `<Outlet />`. Pages are injected into the layout without needing to declare shared chrome themselves.

| File | Active | Wraps |
|---|---|---|
| `AppLayout.tsx` | ✅ | All authenticated pages. Hamburger topbar, collapsible Sidebar (`w-60`↔`w-0`, 300ms), Footer, Toaster. |
| `PublicLayout.tsx` | ✅ | All public pages. Header, Footer, Toaster. |
| `Sidebar.tsx` | ✅ | Used inside `AppLayout`. TREND logo, Asana status pill, nav links, user card + Logout. |
| `DashboardLayout.tsx` | ❌ | Not in active route tree. |
| `MainLayout.tsx` | ❌ | Not in active route tree. |
| `Footer.tsx` | Legacy | Superseded by `components/shared/Footer.tsx`. |

---

## `src/components/`

### `shared/` — Cross-layout components

| File | Description |
|---|---|
| `Header.tsx` | Public site header. TREND logo → `/`, Log In → `/login`, Sign Up → `/register`. |
| `Footer.tsx` | Site footer with vertical gradient (`#0B3A78` → `#0E5E74` → `#0FA36B`), frosted-glass logo, About toggle, Terms/Privacy links. |
| `Toaster.tsx` | Listens for `app:toast` events on `window`. Renders toasts fixed top-right. Auto-dismisses after 3.5s with slide+fade animation. |
| `TrendLogoLight.tsx` | Inline SVG TREND logo variant for dark backgrounds (white text, green N, green dot). |

### `ui/` — Primitive components

| File | Description |
|---|---|
| `Button.tsx` | Button with `variant` (`primary`/`secondary`/`outline`) and `size` (`sm`/`md`/`lg`) props. |
| `Badge.tsx` | Small label/chip with color variants. |
| `Card.tsx` | Generic card wrapper (rounded corners, shadow). |
| `WaveformIcon.tsx` | Animated SVG waveform icon. |

### `sections/` — Landing page sections

| File | Description |
|---|---|
| `HeroSection.tsx` | Hero with headline, sub-copy, and CTA buttons. |
| `FeaturesSection.tsx` | Feature grid cards. |
| `DashboardCard.tsx` | Summary card used in the Dashboard section mockup. |

---

## `src/pages/`

Every file in `pages/` maps to one or more routes in `App.tsx`. No page declares its own layout shell.

| File | Route(s) | Layout | Key State / Behavior |
|---|---|---|---|
| `LandingPage.tsx` | `/`, `/landing` | PublicLayout | Static marketing page |
| `LoginPage.tsx` | `/login`, `/signin` | PublicLayout | Email + password form |
| `RegisterPage.tsx` | `/register`, `/signup` | PublicLayout | Registration form |
| `SetupPage.tsx` | `/setup` | PublicLayout | Asana/Slack integration cards, Continue button |
| `DashboardPage.tsx` | `/dashboard` | AppLayout | File input, drag-drop zone, Record button |
| `RecordPage.tsx` | `/record` | AppLayout | `isRecording`, `recordingTime`, interval timer |
| `CreateMeetingPage.tsx` | `/create-meeting` | AppLayout | `selectedDate`, `attendees[]`, `aiEnabled` |
| `TranscriptDashboardPage.tsx` | `/transcript` | AppLayout | `aiTasks[]`, `selectionPopup`, text→task conversion, Asana sync |
| `MinutesVerifiedPage.tsx` | `/minutes-verified` | AppLayout | Static confirmation screen |
| `MeetingSummaryPage.tsx` | `/summary` | AppLayout | Per-card draft/edit/save/cancel inline editing |
| `HistoryPage.tsx` | `/history` | AppLayout | `selectedMeetingId`, click-to-select rows, slide-in analysis panel |
| `ProfileSettingsPage.tsx` | `/settings` | AppLayout | `fullName`, `email`, `profileImage` via FileReader |
| `AISettingsPage.tsx` | `/settings/ai` | AppLayout | `selectedSummaryStyle`, comparison toggle |
| `SettingsPagesec.tsx` | `/settings/security` | AppLayout | Password, 2FA, notifications, dark mode |
| `RoadmapPage.tsx` | `/roadmap` | AppLayout | Document view, Edit All / Export buttons |

---

*Based on the actual file tree and source code — no inferred or assumed structure.*
