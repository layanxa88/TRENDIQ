# TREND

**AI-powered meeting intelligence platform.** TREND converts meeting recordings and live audio into structured transcripts, automatically surfaces action items, and syncs approved tasks directly to Asana — all from a single, unified workspace.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Main Pages](#main-pages)
- [Integrations](#integrations)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Future Improvements](#future-improvements)
- [Documentation](#documentation)

---

## Overview

TREND is a SaaS-style React frontend that provides an end-to-end workflow for turning meetings into results:

1. **Capture** — Upload a recording or record directly in the browser
2. **Transcribe** — View a structured, speaker-attributed transcript
3. **Extract** — AI detects action items and generates editable task cards
4. **Sync** — Approve tasks and push them to Asana in one click
5. **Review** — Read AI-generated meeting summaries and browse history

The application is a fully client-side SPA with no backend dependency in the current implementation.

---

## Key Features

| Feature | Description |
|---|---|
| **Recording Studio** | Start/stop recording with live timer and animated pulse indicator |
| **File Upload** | Drag-and-drop or file-picker upload (MP4, MOV, WAV) on the Dashboard |
| **Live Transcript** | Speaker-attributed transcript with timestamp-stamped messages |
| **Text → Task** | Select any transcript text to create a task via a floating popup |
| **AI Task Cards** | Editable cards with badge types, assignee, due date, and include/exclude toggle |
| **Asana Sync** | One-click approve and sync of selected tasks; confirmed on a dedicated success screen |
| **Meeting Summary** | AI-generated summary cards with Notion-style inline editing |
| **Action Items** | Post-meeting checklist with assignee and priority metadata |
| **Meeting History** | Searchable history table with date/project filters and per-meeting AI analysis panel |
| **Settings** | Profile, AI preferences, and security settings across three tabbed pages |
| **Toast System** | Non-blocking top-right toasts for all key actions (auto-dismiss 3.5s) |
| **Collapsible Sidebar** | Smooth 300ms slide animation; links to Dashboard, History, Settings, Logout |
| **Micro-interactions** | Button scale, card elevation, fade-in-up for new tasks, pulse on recording |

---

## Tech Stack

| Technology | Version | Role |
|---|---|---|
| [React](https://react.dev) | ^18.2.0 | UI framework |
| [TypeScript](https://www.typescriptlang.org) | ^5.0.0 | Static typing |
| [Vite](https://vitejs.dev) | ^4.4.0 | Build tool & dev server |
| [Tailwind CSS](https://tailwindcss.com) | ^3.3.0 | Utility-first styling |
| [React Router DOM](https://reactrouter.com) | ^7.13.1 | Client-side routing |
| [Lucide React](https://lucide.dev) | ^0.294.0 | Icon library |
| [Axios](https://axios-http.com) | ^1.6.0 | HTTP client (prepared for API integration) |
| PostCSS + Autoprefixer | ^8.4.0 / ^10.4.0 | CSS processing pipeline |

---

## Application Architecture

TREND follows a **layout-based routing architecture** using React Router v7's nested routes:

```
BrowserRouter
├── PublicLayout          → Header + Footer + Toaster
│   ├── /                 LandingPage
│   ├── /login            LoginPage
│   ├── /register         RegisterPage
│   └── /setup            SetupPage
│
└── AppLayout             → Sidebar + Footer + Toaster
    ├── /dashboard        DashboardPage
    ├── /record           RecordPage
    ├── /create-meeting   CreateMeetingPage
    ├── /transcript       TranscriptDashboardPage
    ├── /minutes-verified MinutesVerifiedPage
    ├── /summary          MeetingSummaryPage
    ├── /history          HistoryPage
    ├── /settings         ProfileSettingsPage
    ├── /settings/ai      AISettingsPage
    ├── /settings/security SettingsPagesec
    └── /roadmap          RoadmapPage
```

**Key architectural patterns:**

- **Layout components** (`AppLayout`, `PublicLayout`) wrap page content via React Router `<Outlet />`, injecting persistent UI (header, sidebar, footer, toasts) without each page needing to redeclare it.
- **Custom hooks** (`useToast`, `useMediaQuery`, `useScrollPosition`) encapsulate shared behavior used across pages.
- **Event-bus toasts** — `showToast()` dispatches a `CustomEvent` on `window`; the `Toaster` component listens globally, decoupling notification logic from page components.
- **CSS utility classes** in `src/styles/index.css` define reusable micro-interaction patterns (`.btn-interactive`, `.card-hover`, `.animate-fade-in-up`) applied across pages.

> See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for a deeper breakdown.

---

## Project Structure

```
figma-integration/
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── package.json
└── src/
    ├── App.tsx                    # Route definitions (all routes live here)
    ├── main.tsx                   # ReactDOM entry point
    ├── assets/
    │   └── Container.svg          # TREND brand logo SVG
    ├── styles/
    │   └── index.css              # Tailwind directives + global micro-interaction utilities
    ├── hooks/
    │   ├── useToast.ts            # Event-bus toast dispatcher
    │   ├── useMediaQuery.ts       # Responsive breakpoint hook
    │   └── useScrollPosition.ts   # Scroll tracking hook
    ├── layouts/
    │   ├── AppLayout.tsx          # Authenticated shell (sidebar + topbar + footer + toaster)
    │   ├── PublicLayout.tsx       # Public shell (header + footer + toaster)
    │   └── Sidebar.tsx            # Collapsible left navigation
    ├── components/
    │   ├── shared/
    │   │   ├── Header.tsx         # Public site header
    │   │   ├── Footer.tsx         # Site footer with gradient background
    │   │   ├── Toaster.tsx        # Global toast renderer
    │   │   └── TrendLogoLight.tsx # SVG logo variant for dark backgrounds
    │   ├── ui/
    │   │   ├── Button.tsx         # Button component with variants
    │   │   ├── Badge.tsx          # Badge / chip component
    │   │   ├── Card.tsx           # Card wrapper
    │   │   └── WaveformIcon.tsx   # Animated waveform icon
    │   └── sections/
    │       ├── HeroSection.tsx    # Landing page hero
    │       ├── FeaturesSection.tsx# Landing page features grid
    │       └── DashboardCard.tsx  # Dashboard summary card
    └── pages/
        ├── LandingPage.tsx        # /
        ├── LoginPage.tsx          # /login
        ├── RegisterPage.tsx       # /register
        ├── SetupPage.tsx          # /setup
        ├── DashboardPage.tsx      # /dashboard
        ├── RecordPage.tsx         # /record
        ├── CreateMeetingPage.tsx  # /create-meeting
        ├── TranscriptDashboardPage.tsx  # /transcript
        ├── MinutesVerifiedPage.tsx      # /minutes-verified
        ├── MeetingSummaryPage.tsx       # /summary
        ├── HistoryPage.tsx        # /history
        ├── ProfileSettingsPage.tsx      # /settings
        ├── AISettingsPage.tsx     # /settings/ai
        ├── SettingsPagesec.tsx    # /settings/security
        └── RoadmapPage.tsx        # /roadmap
```

---

## Main Pages

| Page | Route | Description |
|---|---|---|
| **Landing** | `/` | Marketing hero with waveform mockup and CTA buttons |
| **Login** | `/login` | Email + password login form |
| **Register** | `/register` | New user registration form |
| **Setup** | `/setup` | Asana workspace connection onboarding |
| **Dashboard** | `/dashboard` | Upload recording (drag & drop / file picker) or navigate to Record |
| **Record** | `/record` | In-browser recording studio with live timer |
| **Create Meeting** | `/create-meeting` | Schedule a meeting with title, date, time, attendees, and AI toggle |
| **Transcript** | `/transcript` | Speaker transcript, text-to-task conversion, AI task approval |
| **Minutes Verified** | `/minutes-verified` | Asana sync confirmation screen |
| **Meeting Summary** | `/summary` | Inline-editable AI summary cards and action items checklist |
| **History** | `/history` | Searchable meeting log with filters and per-meeting AI analysis |
| **Profile Settings** | `/settings` | Edit profile, photo upload, Asana field mappings |
| **AI Settings** | `/settings/ai` | Summary style selection, task comparison toggle |
| **Security Settings** | `/settings/security` | Password, 2FA, notifications, dark mode |
| **Roadmap** | `/roadmap` | AI-generated product roadmap document view |

---

## Integrations

### Asana
The platform is designed around an Asana integration workflow:

- **Setup page** (`/setup`) — displays Asana workspace connection confirmation and integration status
- **Transcript page** (`/transcript`) — task cards include assignee selectors and an **Approve & Sync to Asana** button
- **Minutes Verified** (`/minutes-verified`) — post-sync confirmation screen with the Asana brand icon
- **Profile Settings** (`/settings`) — includes an Asana field mappings table for configuring which Asana fields map to task properties
- **History filters** (`/history`) — the filter bar includes an Asana Project dropdown

> In the current implementation, the Asana sync is simulated (UI-only). The `Axios` HTTP client is already included as a dependency and is the intended integration point for connecting to the Asana REST API.

### Slack
The **Setup page** includes a Slack integration card for optional workspace connection. Currently UI-only.

---

## Getting Started

### Prerequisites

- **Node.js** 16 or higher
- **npm** 8 or higher

### Installation

```bash
# 1. Navigate to the project directory
cd figma-integration

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The app runs at **`http://localhost:5173`** by default (Vite).

---

## Available Scripts

| Script | Command | Description |
|---|---|---|
| Development | `npm run dev` | Start Vite dev server with HMR |
| Build | `npm run build` | Compile TypeScript and bundle for production |
| Preview | `npm run preview` | Serve the production build locally |

---

## Future Improvements

| Area | Improvement |
|---|---|
| **Authentication** | Connect Login/Register to a backend with JWT or OAuth 2.0 |
| **Transcription** | Integrate a real-time speech-to-text API (Deepgram, AssemblyAI, Whisper) |
| **Asana API** | Replace simulated sync with real Asana REST API calls via Axios |
| **State Management** | Add Zustand or React Query for persistent cross-page state |
| **PDF Export** | Implement "Save as PDF" using `html2pdf.js` or `@react-pdf/renderer` |
| **Dark Mode** | Wire the existing dark mode toggle in Security Settings to Tailwind's `dark:` classes |
| **File Processing** | Connect the Dashboard file upload to a transcription backend |
| **Mobile Layout** | Add responsive breakpoints for tablet and mobile viewports |
| **History Backend** | Replace hardcoded history rows with paginated API data |
| **Testing** | Add unit tests (Vitest) and E2E tests (Playwright) |

---

## Documentation

| File | Description |
|---|---|
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Frontend architecture, data flow, and design patterns |
| [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md) | Detailed file and folder reference |
| [`USER_FLOW.md`](./USER_FLOW.md) | Step-by-step user navigation flow |
| [`ROUTES_REFERENCE.md`](./ROUTES_REFERENCE.md) | Complete route, page, and navigation reference |

---

*Built with React 18 · TypeScript · Vite · Tailwind CSS · React Router v7*
