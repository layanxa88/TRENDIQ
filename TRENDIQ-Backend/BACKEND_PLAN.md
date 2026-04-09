# TREND — Backend Architecture Plan

> **Document Type:** Engineering Planning Document  
> **Version:** 1.0  
> **Status:** Active — Phase 1 Planning  
> **Last Updated:** 2026-03-29  

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [MVP Definition](#2-mvp-definition)
3. [Core Business Flow](#3-core-business-flow)
4. [Core Entities](#4-core-entities)
5. [Detailed Entity Definitions](#5-detailed-entity-definitions)
6. [Entity Relationships](#6-entity-relationships)
7. [Database Design Notes](#7-database-design-notes)
8. [Suggested Status Enums](#8-suggested-status-enums)
9. [API Planning](#9-api-planning)
10. [Backend Folder Structure Plan](#10-backend-folder-structure-plan)
11. [Development Priorities](#11-development-priorities)
12. [Out of Scope for Phase 1](#12-out-of-scope-for-phase-1)
13. [Open Questions / Future Considerations](#13-open-questions--future-considerations)

---

## 1. Project Overview

### What is TREND?

**TREND** is a meeting productivity platform designed to help teams and individuals capture, process, and act on the outcomes of their meetings. The platform handles the full lifecycle of a meeting — from scheduling and transcription through to AI-assisted summarization, task extraction, task approval workflows, and eventually synchronization with external project management tools like Asana and Google Calendar.

### What is the Backend Responsible For?

The TREND backend serves as the **authoritative data layer and business logic engine** for the entire platform. It is responsible for:

- **Persisting all meeting data** — including metadata, raw transcripts, summaries, and extracted tasks
- **Enforcing business rules** — such as task approval workflows and meeting lifecycle transitions
- **Exposing a clean REST API** — consumed by the TREND frontend (React) and potentially future mobile clients
- **Maintaining data integrity** — through well-defined relational schemas, foreign key constraints, and enum-controlled state machines
- **Preparing data for external sync** — structuring approved tasks in a format that can be dispatched to Asana, Google Calendar, or other integrations in future phases

### Main Backend Goal

The core goal of the TREND backend is to **transform the meeting experience into structured, actionable data**. Every meeting a user creates should result in a retrievable transcript, a readable summary, and a clean list of approved action items that can be tracked and synced — without any manual overhead from the user.

### Functional Scope

The backend must support the following core operations:

| Area | Responsibility |
|---|---|
| Meeting Management | Create, retrieve, update, and archive meetings |
| Transcript Storage | Accept and store raw transcript content per meeting |
| Summary Management | Store and retrieve AI-generated or user-provided summaries |
| Task Extraction | Store, manage, and update tasks linked to a meeting |
| Task Approval | Allow tasks to be reviewed and marked as approved |
| Integration Readiness | Store integration preferences and flag tasks for future export |

---

## 2. MVP Definition

### What is the MVP?

The **Minimum Viable Product** for the TREND backend is the smallest set of working, reliable backend functionality that enables the frontend to complete the full meeting lifecycle — from creation to approved tasks — without any workarounds or mocked data.

The MVP is not about building everything. It is about building the **right things first** — the core data flows that the product cannot function without.

### MVP Scope

The following features are **included** in MVP:

| Feature | Description |
|---|---|
| ✅ Create a Meeting | A user can create a meeting with a title, date, and description |
| ✅ Upload / Save Transcript | Raw transcript content is stored and associated with a meeting |
| ✅ Generate / Store Summary | A summary (manual or AI-assisted) is saved against the meeting |
| ✅ Extract & Store Tasks | Action items are parsed and stored as individual task records |
| ✅ Approve Tasks | Tasks can be individually approved by the user |
| ✅ Integration Flags | Tasks are flagged as exportable; settings record tracks integration preferences |

### MVP Exclusions

The following features are explicitly **excluded from MVP**:

| Feature | Reason for Exclusion |
|---|---|
| ❌ Full JWT Authentication | Can be added in Phase 2; MVP uses a simplified userId approach |
| ❌ Real-time Transcript Streaming | Too complex for MVP; batch upload is sufficient |
| ❌ Live Asana / Google Calendar Sync | OAuth + webhook complexity; deferred to Phase 2 |
| ❌ Analytics & Reporting | Not required for core meeting flow |
| ❌ Team / Organisation Accounts | Single-user data model is sufficient for MVP |
| ❌ Notifications Infrastructure | Email / push notifications are a Phase 2 concern |
| ❌ Role-based Access Control | Full RBAC deferred; role field is present for future use |
| ❌ Audit Logging | Important but not required in MVP |

---

## 3. Core Business Flow

The following sequence describes the **primary backend data flow** for a single meeting lifecycle. Every backend system decision should trace back to supporting this flow cleanly.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       TREND CORE BACKEND FLOW                           │
└─────────────────────────────────────────────────────────────────────────┘

Step 1 — Meeting Created
  → User submits meeting details (title, description, date)
  → Backend creates a Meeting record with status: DRAFT
  → Meeting is associated with a userId

Step 2 — Transcript Stored
  → User uploads or submits raw transcript content
  → Backend creates a Transcript record linked to the Meeting
  → Transcript stores source type (manual upload, recording, etc.)

Step 3 — Summary Generated or Saved
  → Backend receives a summary (AI-generated or user-written)
  → Summary is stored and linked to the Meeting
  → Meeting status transitions to: IN_PROGRESS

Step 4 — Tasks Extracted and Stored
  → Action items extracted from transcript or summary
  → Each task is stored as a Task record linked to the Meeting
  → Tasks begin with status: PENDING and approved: false

Step 5 — Tasks Reviewed and Approved
  → User reviews tasks through the frontend
  → User approves individual tasks via PATCH /tasks/:id
  → Approved tasks have approved: true and status transitions as needed

Step 6 — Meeting Completed
  → User finalises the meeting
  → Meeting status transitions to: COMPLETED
  → Approved tasks are flagged for future external export

Step 7 — Integration Export (Future Phase)
  → Approved tasks with exportedToAsana: false are queued
  → Sync logic dispatches them to Asana / Google Calendar
  → exportedToAsana flag is set to true after successful sync
```

---

## 4. Core Entities

### Overview

The TREND data model is built around **six core entities**. Each entity represents a distinct concept in the product domain. Together, they form a complete, relational picture of a meeting and its outcomes.

---

### User

**Purpose:** Represents an authenticated person using the TREND platform.

**Why it exists:** Every meeting, task, and setting must belong to someone. The User is the root ownership anchor for all data in the system.

**Core fields:** id, name, email, role, createdAt, updatedAt

**Connections:** A User owns many Meetings and has one IntegrationSettings record.

---

### Meeting

**Purpose:** Represents a single meeting event, its metadata, and its lifecycle status.

**Why it exists:** The Meeting is the central entity. Everything else — transcripts, summaries, tasks — exists in the context of a meeting. Without a Meeting record, nothing else can be stored.

**Core fields:** id, userId, title, description, date, status, createdAt, updatedAt

**Connections:** Belongs to a User. Has one Transcript, one Summary, and many Tasks.

---

### Transcript

**Purpose:** Stores the raw spoken content of a meeting, either uploaded manually or captured through a recording source.

**Why it exists:** The transcript is the raw data that powers summary generation and task extraction. It is the source of truth for what was said in the meeting.

**Core fields:** id, meetingId, content, source, createdAt, updatedAt

**Connections:** Belongs to one Meeting. One meeting has at most one Transcript.

---

### Summary

**Purpose:** Stores a human-readable or AI-generated narrative summary of the meeting's key points and decisions.

**Why it exists:** A raw transcript is too verbose for quick review. The summary distills the meeting into a format that is actionable and easy to share.

**Core fields:** id, meetingId, content, generatedBy, createdAt, updatedAt

**Connections:** Belongs to one Meeting. One meeting has at most one Summary.

---

### Task

**Purpose:** Represents a single action item extracted from the meeting — something that needs to be done by a person before a deadline.

**Why it exists:** Tasks are the primary output of value from a meeting. They are what users care about tracking, approving, and eventually syncing to project management tools.

**Core fields:** id, meetingId, title, description, assigneeName, dueDate, status, priority, approved, exportedToAsana, createdAt, updatedAt

**Connections:** Belongs to one Meeting. Many Tasks can belong to one Meeting.

---

### IntegrationSettings

**Purpose:** Stores the per-user settings for third-party integrations and UI preferences that need to be persisted server-side.

**Why it exists:** Integration flags like Asana enabled, Google Calendar sync, and notification preferences must be stored in the database — not just localStorage — so they travel with the user across devices.

**Core fields:** id, userId, asanaEnabled, googleCalendarEnabled, emailNotifications, autoTaskComparison, darkMode, createdAt, updatedAt

**Connections:** Belongs to one User. Each User has exactly one IntegrationSettings record.

---

## 5. Detailed Entity Definitions

### User

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key, auto-generated |
| `name` | String | Full display name |
| `email` | String | Unique, used for lookup |
| `passwordHash` | String | Hashed password (bcrypt) |
| `role` | Enum (Role) | USER or ADMIN |
| `createdAt` | DateTime | Auto-set on creation |
| `updatedAt` | DateTime | Auto-updated on change |

---

### Meeting

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `userId` | UUID | Foreign key → User |
| `title` | String | Meeting title |
| `description` | String? | Optional description |
| `date` | DateTime | Scheduled or actual date |
| `status` | Enum (MeetingStatus) | DRAFT → IN_PROGRESS → COMPLETED → ARCHIVED |
| `createdAt` | DateTime | Auto-set on creation |
| `updatedAt` | DateTime | Auto-updated on change |

---

### Transcript

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `meetingId` | UUID | Foreign key → Meeting (unique) |
| `content` | Text | Full raw transcript text |
| `source` | String | e.g. "manual", "upload", "recording" |
| `createdAt` | DateTime | Auto-set on creation |
| `updatedAt` | DateTime | Auto-updated on change |

---

### Summary

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `meetingId` | UUID | Foreign key → Meeting (unique) |
| `content` | Text | Full summary text |
| `generatedBy` | String | e.g. "ai", "user", "hybrid" |
| `createdAt` | DateTime | Auto-set on creation |
| `updatedAt` | DateTime | Auto-updated on change |

---

### Task

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `meetingId` | UUID | Foreign key → Meeting |
| `title` | String | Short task description |
| `description` | String? | Optional extended notes |
| `assigneeName` | String? | Name of person assigned |
| `dueDate` | DateTime? | Optional deadline |
| `status` | Enum (TaskStatus) | PENDING → APPROVED → IN_PROGRESS → DONE |
| `priority` | Enum (Priority) | LOW, MEDIUM, HIGH |
| `approved` | Boolean | false by default; true once reviewed |
| `exportedToAsana` | Boolean | false by default; true after Asana sync |
| `createdAt` | DateTime | Auto-set on creation |
| `updatedAt` | DateTime | Auto-updated on change |

---

### IntegrationSettings

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `userId` | UUID | Foreign key → User (unique) |
| `asanaEnabled` | Boolean | Default: false |
| `googleCalendarEnabled` | Boolean | Default: false |
| `emailNotifications` | Boolean | Default: true |
| `autoTaskComparison` | Boolean | Default: true |
| `darkMode` | Boolean | Default: false |
| `createdAt` | DateTime | Auto-set on creation |
| `updatedAt` | DateTime | Auto-updated on change |

---

## 6. Entity Relationships

### Relationship Summary

All relationships in the TREND data model are straightforward and intentionally simple for Phase 1. There are no many-to-many relationships in the MVP.

```
User ──────────── has many ──────────── Meeting
User ──────────── has one ───────────── IntegrationSettings
Meeting ────────── has one ──────────── Transcript
Meeting ────────── has one ──────────── Summary
Meeting ────────── has many ─────────── Task
```

### Relationship Details

- **User → Meeting** — One User can own many Meetings. Each Meeting belongs to exactly one User via `userId`. When a User is deleted, their Meetings should cascade or be handled explicitly.

- **Meeting → Transcript** — Each Meeting has at most one Transcript. The relationship is one-to-one enforced by a unique constraint on `Transcript.meetingId`. If a transcript is re-uploaded, the existing record is updated rather than duplicated.

- **Meeting → Summary** — Each Meeting has at most one Summary. Same one-to-one enforcement as Transcript. The generatedBy field distinguishes AI vs user-authored summaries.

- **Meeting → Task** — One Meeting can have many Tasks. This is a one-to-many relationship. Tasks are the primary actionable output of the meeting pipeline and may be added, edited, approved, or removed independently.

- **User → IntegrationSettings** — Each User has exactly one IntegrationSettings record. This is enforced by a unique constraint on `IntegrationSettings.userId`. The record is created automatically when a new user registers.

---

## 7. Database Design Notes

### Database Choice

A **relational database** is the correct choice for TREND. The data model is structured, relationships between entities are predictable, and data integrity across joins (meetings → tasks, meetings → summaries) is a hard requirement.

**Recommended database: PostgreSQL**

PostgreSQL is production-grade, widely supported, supports UUIDs natively, handles JSON fields for future flexibility, and integrates cleanly with Prisma ORM.

### ORM Choice: Prisma

**Prisma** is the chosen ORM for this project for the following reasons:

- Type-safe query client auto-generated from the schema
- Clean, readable schema syntax in `schema.prisma`
- First-class migration management with `prisma migrate`
- Strong TypeScript support
- Excellent developer experience for rapid, structured backend development

### Design Guidelines

| Principle | Implementation |
|---|---|
| **Stable IDs** | Use UUIDs (`@id @default(uuid())`) for all primary keys — never auto-increment integers |
| **Timestamps** | Every entity must have `createdAt` and `updatedAt` — auto-managed by Prisma |
| **Enums** | Use Prisma enums for `MeetingStatus`, `TaskStatus`, `Priority`, and `Role` to prevent invalid data |
| **Foreign Keys** | All relationships must be enforced at the database level, not just application level |
| **Nullable Fields** | Only mark fields as optional (`?`) when the business logic genuinely allows null |
| **No Premature Complexity** | Do not add JSON blobs, polymorphic associations, or advanced indexing until needed |
| **Unique Constraints** | Apply `@unique` on `Transcript.meetingId`, `Summary.meetingId`, `IntegrationSettings.userId` |
| **Cascade Behaviour** | Define `onDelete` behaviour explicitly — do not rely on database defaults |

---

## 8. Suggested Status Enums

### MeetingStatus

Controls the lifecycle of a meeting from creation to archive.

| Value | Meaning |
|---|---|
| `DRAFT` | Meeting created but transcript/summary not yet added |
| `IN_PROGRESS` | Transcript or summary has been added; tasks may be pending |
| `COMPLETED` | All tasks reviewed and meeting is finalised |
| `ARCHIVED` | Meeting is closed and not actively shown in default views |

### TaskStatus

Controls the state of a single extracted action item.

| Value | Meaning |
|---|---|
| `PENDING` | Task extracted but not yet reviewed by user |
| `APPROVED` | Task has been reviewed and approved |
| `IN_PROGRESS` | Task is actively being worked on |
| `DONE` | Task has been completed |
| `CANCELLED` | Task was rejected or no longer relevant |

### Priority

Controls urgency of a task for display and sorting purposes.

| Value | Meaning |
|---|---|
| `LOW` | Nice to have; no immediate deadline |
| `MEDIUM` | Should be completed within the sprint |
| `HIGH` | Urgent; must be completed before next meeting |

### Role

Controls user-level access for future permission handling.

| Value | Meaning |
|---|---|
| `USER` | Standard user with access to their own meetings |
| `ADMIN` | Platform administrator with elevated access |

---

## 9. API Planning

### Design Philosophy

All API endpoints follow REST conventions. Resource names are plural nouns. Actions are expressed through HTTP methods. The API is versioned under `/api/v1` to allow for breaking changes without disrupting existing clients.

### Base URL

```
http://localhost:4000/api/v1
```

---

### Meetings

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/meetings` | Create a new meeting for the authenticated user |
| `GET` | `/meetings` | Retrieve all meetings belonging to the current user |
| `GET` | `/meetings/:id` | Retrieve a single meeting by ID |
| `PATCH` | `/meetings/:id` | Update meeting details or status |
| `DELETE` | `/meetings/:id` | Soft-delete or archive a meeting |

#### `POST /meetings`
- **Intent:** User creates a new meeting
- **Body:** `{ title, description, date }`
- **Backend responsibility:** Validate input, create Meeting record with `status: DRAFT`, associate with userId

#### `GET /meetings`
- **Intent:** Fetch all meetings for the current user
- **Backend responsibility:** Query all meetings by userId, return with summary metadata

#### `GET /meetings/:id`
- **Intent:** Fetch full detail for one meeting
- **Backend responsibility:** Return meeting + nested transcript, summary, task count

#### `PATCH /meetings/:id`
- **Intent:** Update title, description, date, or status
- **Backend responsibility:** Validate status transitions, update record

---

### Transcripts

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/meetings/:id/transcript` | Save or replace the transcript for a meeting |
| `GET` | `/meetings/:id/transcript` | Retrieve the transcript for a meeting |

#### `POST /meetings/:id/transcript`
- **Intent:** Submit raw transcript content for a meeting
- **Body:** `{ content, source }`
- **Backend responsibility:** Upsert transcript (create or update if one exists), link to meeting

#### `GET /meetings/:id/transcript`
- **Intent:** Retrieve the full transcript text for a meeting
- **Backend responsibility:** Return transcript content or 404 if none exists

---

### Summaries

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/meetings/:id/summary` | Save or replace the summary for a meeting |
| `GET` | `/meetings/:id/summary` | Retrieve the summary for a meeting |

#### `POST /meetings/:id/summary`
- **Intent:** Store a generated or manually written summary
- **Body:** `{ content, generatedBy }`
- **Backend responsibility:** Upsert summary, update meeting status to `IN_PROGRESS`

#### `GET /meetings/:id/summary`
- **Intent:** Retrieve the meeting summary
- **Backend responsibility:** Return summary content or 404 if none exists

---

### Tasks

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/meetings/:id/tasks` | Create one or more tasks for a meeting |
| `GET` | `/meetings/:id/tasks` | Get all tasks for a meeting |
| `PATCH` | `/tasks/:id` | Update a task (status, approval, details) |
| `DELETE` | `/tasks/:id` | Remove a task |

#### `POST /meetings/:id/tasks`
- **Intent:** Extract and store action items from a meeting
- **Body:** `{ tasks: [{ title, description, assigneeName, dueDate, priority }] }`
- **Backend responsibility:** Batch-create task records linked to the meeting

#### `GET /meetings/:id/tasks`
- **Intent:** Retrieve all tasks for a meeting for review
- **Backend responsibility:** Return tasks sorted by priority/status

#### `PATCH /tasks/:id`
- **Intent:** Update task status, approve it, or mark as exported
- **Body:** `{ status?, approved?, exportedToAsana?, assigneeName?, dueDate? }`
- **Backend responsibility:** Partial update with validation of enum transitions

---

### User Settings

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/users/:id/settings` | Retrieve integration settings for a user |
| `PATCH` | `/users/:id/settings` | Update integration/UI settings for a user |

#### `GET /users/:id/settings`
- **Intent:** Fetch the user's current integration and preference settings
- **Backend responsibility:** Return settings record or auto-create defaults if none exists

#### `PATCH /users/:id/settings`
- **Intent:** Update one or more settings fields
- **Body:** `{ asanaEnabled?, googleCalendarEnabled?, emailNotifications?, darkMode?, ... }`
- **Backend responsibility:** Partial update of the settings record

---

## 10. Backend Folder Structure Plan

### Recommended Structure

```
backend/
│
├── prisma/
│   └── schema.prisma            # Prisma schema — all models, enums, relations
│
├── src/
│   ├── config/
│   │   └── database.js          # Prisma client singleton — shared across app
│   │
│   ├── controllers/
│   │   ├── meeting.controller.js     # Request handlers for meeting routes
│   │   ├── transcript.controller.js  # Request handlers for transcript routes
│   │   ├── summary.controller.js     # Request handlers for summary routes
│   │   ├── task.controller.js        # Request handlers for task routes
│   │   └── settings.controller.js    # Request handlers for user settings routes
│   │
│   ├── routes/
│   │   ├── index.js                  # Aggregates all routers under /api/v1
│   │   ├── meeting.routes.js         # /meetings and /meetings/:id routes
│   │   ├── transcript.routes.js      # /meetings/:id/transcript routes
│   │   ├── summary.routes.js         # /meetings/:id/summary routes
│   │   ├── task.routes.js            # /meetings/:id/tasks and /tasks/:id routes
│   │   └── settings.routes.js        # /users/:id/settings routes
│   │
│   ├── services/
│   │   ├── meeting.service.js        # Business logic for meeting operations
│   │   ├── transcript.service.js     # Business logic for transcript operations
│   │   ├── summary.service.js        # Business logic for summary operations
│   │   ├── task.service.js           # Business logic for task operations
│   │   └── settings.service.js       # Business logic for settings operations
│   │
│   ├── middleware/
│   │   ├── errorHandler.js           # Global Express error handler
│   │   ├── notFound.js               # 404 catch-all handler
│   │   └── validate.js               # Request body validation middleware
│   │
│   ├── validators/
│   │   ├── meeting.validator.js      # Joi/Zod schemas for meeting input
│   │   ├── task.validator.js         # Joi/Zod schemas for task input
│   │   └── settings.validator.js     # Joi/Zod schemas for settings input
│   │
│   ├── utils/
│   │   ├── response.js               # Standardized API response helpers
│   │   └── logger.js                 # Structured logging utility
│   │
│   ├── lib/
│   │   └── prisma.js                 # Prisma client instance (exported singleton)
│   │
│   ├── app.js                        # Express app setup — middleware, routes, error handlers
│   └── server.js                     # Entry point — starts HTTP server on configured port
│
├── .env                             # Environment variables (DB URL, PORT, etc.) — never commit
├── .env.example                     # Template for required env variables — safe to commit
├── .gitignore                        # Excludes node_modules, .env, dist, prisma client
├── package.json                     # Project manifest — dependencies and scripts
└── BACKEND_PLAN.md                  # This document
```

### Folder Responsibilities

| Folder / File | Responsibility |
|---|---|
| `prisma/schema.prisma` | Single source of truth for the entire database schema |
| `src/config/` | Application-level configuration (DB connection, env parsing) |
| `src/controllers/` | Thin HTTP layer — parse request, call service, return response |
| `src/routes/` | Express router definitions — maps HTTP method + path to controller |
| `src/services/` | All business logic and database queries via Prisma — no HTTP context |
| `src/middleware/` | Cross-cutting concerns — error handling, validation, auth (future) |
| `src/validators/` | Input validation schemas — keep validation separate from business logic |
| `src/utils/` | Reusable helper functions with no business-domain awareness |
| `src/lib/` | Shared library instances (Prisma client, future: Redis, AI client) |
| `app.js` | Configures Express — registers middleware, mounts routes |
| `server.js` | Starts the HTTP server — separated from app for testability |
| `.env` | Runtime secrets and configuration — never committed to version control |
| `.env.example` | Documents all required environment variables with placeholder values |

---

## 11. Development Priorities

### Correct Implementation Order

Building a backend in the wrong order is the most common cause of rework. The following sequence must be respected:

```
Phase 1A — Foundation
  [1] ✅ Define the full plan (this document)
  [2]    Set up the backend project (Node.js, Express, package.json)
  [3]    Configure environment variables (.env)
  [4]    Set up Prisma and connect to PostgreSQL
  [5]    Write and validate the Prisma schema
  [6]    Run initial migration — create tables in the database

Phase 1B — Core API
  [7]    Implement Meeting routes and service (create + get)
  [8]    Implement Transcript routes and service (upsert + get)
  [9]    Implement Summary routes and service (upsert + get)
  [10]   Implement Task routes and service (create + get + patch)
  [11]   Implement Settings routes and service (get + patch)
  [12]   Add global error handling and 404 middleware
  [13]   Test all endpoints manually using a REST client (Postman / Insomnia)

Phase 1C — Stabilisation
  [14]   Add input validation to all routes
  [15]   Add structured error responses
  [16]   Write basic integration tests for core flows
  [17]   Review and clean up before frontend connection

Phase 2 — Frontend Connection (Future)
  [18]   Connect TREND React frontend to backend API
  [19]   Replace localStorage state with server-persisted data

Phase 3 — Auth & Integrations (Future)
  [20]   Implement JWT authentication
  [21]   Add Asana OAuth and task sync
  [22]   Add Google Calendar sync
```

### Why This Order Matters

- **Schema before code** — Writing routes before finalising the schema leads to migration churn
- **Services before controllers** — Business logic must be unit-testable without HTTP
- **Error handling before features** — Adding error handling at the end is always harder
- **Manual testing before frontend** — Validate the API contract before the frontend depends on it

---

## 12. Out of Scope for Phase 1

The following items are intentionally deferred. They are acknowledged, planned for, but **must not be built** until Phase 1 is stable and validated.

| Feature | Reason Deferred |
|---|---|
| **JWT / Session Authentication** | Requires middleware, refresh token handling, and security hardening — Phase 2 |
| **Role-based Access Control (RBAC)** | Role field exists in schema but enforcement logic is Phase 2 |
| **Asana OAuth + Live Sync** | Requires OAuth callback server, webhook handling, and API client — Phase 3 |
| **Google Calendar Integration** | Same complexity as Asana — Phase 3 |
| **Email Notifications** | Requires email provider integration (SendGrid / SES) — Phase 2 |
| **Real-time Transcript Streaming** | Requires WebSocket or SSE infrastructure — Phase 3 |
| **AI Transcript Processing Pipeline** | Requires AI provider integration (OpenAI / Whisper) — Phase 2 |
| **Full Analytics / Reporting API** | No frontend need in MVP — Phase 3 |
| **Organisation / Team Accounts** | Multi-tenancy adds significant schema complexity — Phase 3 |
| **File / Audio Upload Storage** | Requires cloud storage (S3 / GCS) — Phase 2 |
| **Audit Log System** | Compliance feature — Phase 3 |
| **Rate Limiting & Advanced Security** | Essential before production; deferred until pre-launch hardening |
| **Production Infrastructure** | Docker, CI/CD, secrets management — post-MVP |

---

## 13. Open Questions / Future Considerations

The following questions do not need to be answered before Phase 1 begins, but they must be resolved before Phase 2 work starts. They should be tracked in the project backlog.

### Product Questions

1. **Will meeting summaries be AI-generated or manually written first?**  
   The schema supports both (`generatedBy` field), but the API flow and UX differ significantly. This determines whether an AI provider integration is in Phase 1 or 2.

2. **Will transcripts come from manual text upload, audio file upload, or live recording?**  
   Each source type requires different infrastructure. Manual text upload is simplest and is what MVP supports. Audio + live recording are Phase 2/3.

3. **Will tasks support multiple assignees?**  
   Currently `assigneeName` is a single string. If multi-assignee is needed, a separate `TaskAssignee` join table will be required. This is a schema-breaking change if deferred too long.

4. **Will meetings support multiple participants with individual voice mappings?**  
   The frontend shows a voice mapping feature. This suggests a `Participant` entity may be needed in Phase 2.

### Technical Questions

5. **Will Asana and Google Calendar require OAuth per-user or a shared service account?**  
   Per-user OAuth is the correct approach for production but requires a full OAuth 2.0 callback server. This significantly impacts the integration architecture.

6. **Will the backend be consumed only by the TREND React frontend, or also by a mobile app?**  
   If a mobile client is planned, the API contract must be versioned more carefully from the start.

7. **What is the expected data scale?**  
   If the platform is expected to support many thousands of concurrent users, caching (Redis), connection pooling, and read replicas should be planned early.

8. **Will organization/team accounts be required?**  
   Multi-tenancy would require a `Workspace` or `Organization` entity above the User level and would touch every query in the system. Must be decided before Phase 1 schema is locked.

9. **What is the data retention policy for transcripts and summaries?**  
   Long transcripts stored in a `Text` column can grow large. A cold storage strategy (S3 archiving) may be needed at scale.

10. **Will there be a need for webhook support in Phase 2?**  
    External tools like Asana often push updates back via webhooks. If bi-directional sync is needed, the backend must expose webhook receiver endpoints in Phase 2.

---

*End of BACKEND_PLAN.md — Version 1.0*
