# Routes Reference — TREND

> All routes are defined in `src/App.tsx`. Source: React Router v7 nested route configuration.

---

## Layout Groups

| Layout | File | Shell |
|---|---|---|
| `PublicLayout` | `src/layouts/PublicLayout.tsx` | Header + Footer + Toaster |
| `AppLayout` | `src/layouts/AppLayout.tsx` | Sidebar + Footer + Toaster |

---

## Public Routes

| Path | Alias | Component | Page | Purpose |
|---|---|---|---|---|
| `/` | `/landing` | `LandingPage.tsx` | Landing | Marketing hero, CTA to Log In / Sign Up |
| `/login` | `/signin` | `LoginPage.tsx` | Login | Email + password login form |
| `/register` | `/signup` | `RegisterPage.tsx` | Register | New user registration form |
| `/setup` | — | `SetupPage.tsx` | Quick Setup | Asana workspace connection onboarding |

---

## App Routes

| Path | Component | Page | Purpose |
|---|---|---|---|
| `/dashboard` | `DashboardPage.tsx` | Dashboard | Upload recordings or navigate to Record |
| `/record` | `RecordPage.tsx` | Recording Studio | In-browser recording with live timer |
| `/create-meeting` | `CreateMeetingPage.tsx` | Create Meeting | Schedule a meeting (title, date, time, attendees, AI toggle) |
| `/transcript` | `TranscriptDashboardPage.tsx` | Transcript | Live transcript, AI task cards, text→task, Asana sync |
| `/minutes-verified` | `MinutesVerifiedPage.tsx` | Minutes Verified | Post-sync Asana confirmation screen |
| `/summary` | `MeetingSummaryPage.tsx` | Meeting Summary | Inline-editable AI summary cards, action items, PDF/approve |
| `/history` | `HistoryPage.tsx` | History | Meeting log with search, filters, AI analysis panel |
| `/settings` | `ProfileSettingsPage.tsx` | Profile Settings | Profile photo, name, email, Asana field mappings |
| `/settings/ai` | `AISettingsPage.tsx` | AI Settings | Summary style, automatic task comparison toggle |
| `/settings/security` | `SettingsPagesec.tsx` | Security Settings | Password, 2FA, notifications, dark mode |
| `/roadmap` | `RoadmapPage.tsx` | Roadmap | AI-generated product roadmap document view |

---

## Fallback

| Path | Behavior |
|---|---|
| `*` | `<Navigate to="/" replace />` — redirects any unmatched URL to Landing |

---

## Programmatic Navigation (`useNavigate`)

Button-triggered navigations inside page components, not declared in `App.tsx`.

| Page | Trigger | Navigates To |
|---|---|---|
| `SetupPage` | Continue to Dashboard | `/dashboard` |
| `DashboardPage` | Record button | `/record` |
| `DashboardPage` | File selected | `/transcript` |
| `RecordPage` | Next button | `/transcript` |
| `TranscriptDashboardPage` | Approve & Sync to Asana | `/minutes-verified` |
| `MinutesVerifiedPage` | View Meeting Minutes | `/summary` |
| `MeetingSummaryPage` | Approve & Go Home | `/` |
| `HistoryPage` | Open Full Transcript | `/transcript` |
| `Sidebar` | Logout button | `/` |

---

## Settings Tab Navigation (`NavLink`)

The three settings pages share a tab bar rendered with `NavLink`. Active tab: `text-green-600 border-b-2 border-green-600`.

| Tab Label | Route | Component |
|---|---|---|
| General | `/settings` | `ProfileSettingsPage` |
| AI Preferences | `/settings/ai` | `AISettingsPage` |
| Security | `/settings/security` | `SettingsPagesec` |

---

## Sidebar Navigation (`NavLink`)

Persistent links in `AppLayout` via `Sidebar.tsx`. Active link: `text-green-600`.

| Item | Route | Type |
|---|---|---|
| Dashboard | `/dashboard` | NavLink |
| History | `/history` | NavLink |
| Settings | `/settings` | NavLink |
| Logout | `/` | `useNavigate` button |

---

## Route Counts

| Group | Unique Paths | With Aliases |
|---|---|---|
| Public | 4 | 7 |
| App | 11 | 11 |
| Fallback | 1 | 1 |
| **Total** | **16** | **19** |

---

*Source: `src/App.tsx` · `src/layouts/Sidebar.tsx` · all files in `src/pages/`*
