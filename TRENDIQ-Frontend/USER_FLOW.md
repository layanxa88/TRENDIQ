# User Flow — TREND

> End-to-end navigation flow from first visit to meeting summary, based on the actual routes and `navigate()` calls in the codebase.

---

## High-Level Flow

```
[Landing]
    │
    ├── Log In ──────► [Login] ──────────────────────────────────► [Dashboard]
    │                                                                    │
    └── Sign Up ─────► [Register] ──► [Setup / Onboarding] ────────────►│
                                                                         │
                              ┌──────────────────────────────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │     Dashboard       │
                    │  /dashboard         │
                    └──┬──────┬───────────┘
                       │      │
               [Record]│      │[Upload File]
                 /record│      │
                       │      │
                       └──┬───┘
                          │
                   [Transcript]
                   /transcript
                   AI Tasks Panel
                          │
               Approve & Sync to Asana
                          │
                  [Minutes Verified]
                  /minutes-verified
                          │
                  View Meeting Minutes
                          │
                  [Meeting Summary]
                  /summary
                          │
                  Approve & Go Home
                          │
                      [Landing /]
```

---

## Step-by-Step Flow

### Step 1 — Landing Page `/`

The entry point for all users. The shared Header provides two actions:

- **Log In** → `/login`
- **Sign Up** → `/register`

---

### Step 2 — Authentication

**Login** `/login`
- Email and password form
- On success → `/dashboard`
- Also reachable at `/signin`

**Register** `/register`
- New account form
- On success → `/setup`
- Also reachable at `/signup`

---

### Step 3 — Onboarding Setup `/setup`

One-time step shown after registration.

- Displays a green success banner confirming Asana workspace connection
- Shows integration cards for **Asana** (connected) and **Slack** (optional)
- **Continue to Dashboard** button → `/dashboard`

---

### Step 4 — Dashboard `/dashboard`

The main authenticated landing screen. Three ways to start:

| User Action | Result |
|---|---|
| Click **Select Files** | OS file picker opens (MP4/MOV/WAV) → on selection navigates to `/transcript` |
| Click **Record** | Navigates to `/record` |
| Navigate to `/create-meeting` | Opens the meeting scheduling form |

The **Sidebar** is accessible on all app pages with links to Dashboard, History, Settings, and Logout.

---

### Step 5a — Recording Studio `/record`

1. Page loads with idle recording indicator
2. **Start Recording** → indicator turns red with pulse animation, timer starts counting
3. **Stop Recording** → timer stops, indicator returns to idle
4. **Next** → `/transcript`

---

### Step 5b — Create Meeting `/create-meeting`

Allows scheduling a future meeting:

1. Edit meeting title inline
2. Pick a date from the interactive calendar
3. Set start and end times
4. Add or remove attendees
5. Toggle AI features on/off
6. **Create Meeting** → saves meeting

---

### Step 6 — Transcript Dashboard `/transcript`

The core AI workspace, split into two panels:

**Left — Transcript**
- Speaker-attributed messages (Speaker A, B, C) with timestamps
- A green **LIVE** pill indicates active session
- **Select any transcript text** → a floating **"Convert to Task"** button appears
- Clicking it creates a new task card (badge: `FROM TRANSCRIPT`) and fires a toast

**Right — AI Tasks**
- AI-generated task cards with:
  - Badge type (NEW TASK / RELATED TASK / FROM TRANSCRIPT)
  - Editable title, assignee dropdown, due date
  - **Include** checkbox and **Remove** button
- New cards animate in with `fade-in-up`
- **Approve & Sync to Asana** → syncs checked tasks, fires toast, navigates to `/minutes-verified`

---

### Step 7 — Minutes Verified `/minutes-verified`

Confirmation screen after Asana sync:

- Asana icon + "Minutes Verified." heading
- **View in Asana** — external link (UI only in current implementation)
- **View Meeting Minutes** → `/summary`

---

### Step 8 — Meeting Summary `/summary`

AI-generated meeting document:

**Summary Cards** — two inline-editable cards (Expansion Strategy / Infrastructure Upgrade):
- Click the edit icon → card border turns green, text becomes editable
- **Save** → commits changes, fires *"Summary updated"* toast
- **Cancel** → restores original text
- **Edit All** → opens both cards for editing simultaneously

**Action Items** — checklist with assignee, due date, and priority badge per item

**Bottom Bar:**
- **Save as PDF** → fires *"Summary saved as PDF"* toast
- **Approve & Go Home** → fires *"Summary approved!"* toast → navigates to `/`

---

### Step 9 — History `/history`

Accessible any time via the sidebar. Browse and analyze past meetings:

1. Use the **search bar** to find meetings by title, transcript, or participants
2. Filter by **Date Range** or **Asana Project** using the filter dropdowns
3. **Click a meeting row** → row highlights green, AI Analysis panel slides in from the right
4. The panel shows: AI summary, top 3 auto-generated tasks with priority badges
5. **Open Full Transcript** → navigates to `/transcript`
6. **X button** on the panel → deselects the meeting and closes the panel

---

### Step 10 — Settings

Accessed via sidebar → Settings → `/settings`. Three tabs:

| Tab | Route | Contents |
|---|---|---|
| **General** | `/settings` | Profile photo upload, name/email edit, subscription info, Asana field mappings |
| **AI Preferences** | `/settings/ai` | Summary style (Concise / Detailed / Action-Oriented), task comparison toggle, Save Changes |
| **Security** | `/settings/security` | Change password, 2FA, email notifications, dark mode toggle |

---

### Step 11 — Roadmap `/roadmap`

Document view of an AI-generated product roadmap derived from a meeting:

- Shows meeting title, date, and attendee avatars
- **Edit All** and **Export** action buttons
- AI-structured roadmap content sections

---

## Navigation Quick Reference

| From | Trigger | Destination |
|---|---|---|
| `/` | Log In | `/login` |
| `/` | Sign Up | `/register` |
| `/login` | Submit form | `/dashboard` |
| `/register` | Submit form | `/setup` |
| `/setup` | Continue to Dashboard | `/dashboard` |
| `/dashboard` | Record button | `/record` |
| `/dashboard` | File selected | `/transcript` |
| `/record` | Next button | `/transcript` |
| `/transcript` | Approve & Sync | `/minutes-verified` |
| `/minutes-verified` | View Meeting Minutes | `/summary` |
| `/summary` | Approve & Go Home | `/` |
| `/history` | Open Full Transcript | `/transcript` |
| Any app page | Sidebar → Dashboard | `/dashboard` |
| Any app page | Sidebar → History | `/history` |
| Any app page | Sidebar → Settings | `/settings` |
| Any app page | Sidebar → Logout | `/` |
| `/settings` | AI Preferences tab | `/settings/ai` |
| `/settings` | Security tab | `/settings/security` |

---

*Based on `src/App.tsx`, `src/layouts/Sidebar.tsx`, and all files in `src/pages/`*
