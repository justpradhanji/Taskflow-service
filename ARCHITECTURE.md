# TaskFlow — Architecture

## Table of Contents

- [System Overview](#system-overview)
- [Components](#components)
- [Why API and Worker Share One Codebase](#why-api-and-worker-share-one-codebase-one-dockerfile)
- [Local Tooling vs. Docker Networking](#local-tooling-vs-docker-networking)
- [Data Model](#data-model)
  - [Foreign Key Decisions](#foreign-key-decisions-cascade-vs-restrict)
  - [Why org_members Is a Separate Table](#why-org_members-is-a-separate-table-not-a-column-on-users)
  - [General Relationship Rule](#general-relationship-rule-applied-throughout-the-schema)
  - [Indexes](#indexes)
  - [Soft Delete](#soft-delete)
- [Authentication & Authorization](#authentication--authorization)
  - [Token Strategy](#token-strategy)
  - [Why orgId/role Are Embedded in the JWT](#why-orgidrole-are-embedded-in-the-jwt-not-looked-up-per-request)
  - [Handling Users With No Organization](#handling-users-with-no-organization)
  - [Multi-Tenant Isolation](#multi-tenant-isolation)
  - [Rate Limiting](#rate-limiting)
- [Background Jobs — Task Assignment Notifications](#background-jobs--task-assignment-notifications)
  - [Flow](#flow)
  - [Why the Job Payload Carries IDs, Not Full Data](#why-the-job-payload-carries-ids-not-full-data-email-task-title-etc)
  - [Consistency Strategy](#consistency-strategy-what-happens-if-enqueueing-fails)
  - [Why the Worker Needs Its Own Database Connection](#why-the-worker-needs-its-own-database-connection)
- [Error Handling](#error-handling)
- [Key Technical Decisions (Summary)](#key-technical-decisions-summary)

---

## System Overview

TaskFlow is a multi-tenant project management backend. Every piece of data (projects, tasks, comments) is scoped to an **organization**, and every request is authenticated and tenant-isolated — a user can never read or modify another organization's data, even by guessing IDs.

## Components

```
                    ┌─────────────┐
   Client  ───────▶ │   API       │ ──┐
                    │  (Fastify)  │   │
                    └─────────────┘   │
                          │           │  writes job to
                          │ reads/    │
                          │ writes    ▼
                          │      ┌─────────┐
                          ▼      │  Redis  │◀────┐
                    ┌──────────┐ │ (BullMQ)│     │ reads job from
                    │ Postgres │ └─────────┘     │
                    └──────────┘        │        │
                          ▲             └────▶  ┌────────┐
                          │  reads fresh data   │ Worker │
                          └─────────────────────┤(BullMQ)│
                                                └────────┘
```

- **API (Fastify)** — handles all HTTP traffic: auth, CRUD for organizations/projects/tasks/comments, job status lookups. Stateless; horizontally scalable.
- **Worker (BullMQ consumer)** — a separate Node.js process, **different entry point** (`worker.js`). Consumes notification jobs from Redis, re-fetches fresh data from Postgres, and sends **(mocked)** emails.
- **PostgreSQL** — the single source of truth for all application data.
- **Redis** — backs two independent concerns: BullMQ's job queue, and rate limiting on auth endpoints.

## Why API and Worker share one codebase, one Dockerfile

They're two entry points and both need identical database models and business logic — duplicating that into separate codebases would mean every schema or logic change has to be made twice. Splitting into fully separate services/repos would be premature; that's a decision to make once API and Worker have genuinely independent release cycles or team ownership, which isn't the case here.

## Local tooling vs. Docker networking

Inside Docker Compose's network, containers reach each other by **service name** (`PG_HOST=postgres`, `REDIS_HOST=redis`). When running commands from your host machine (e.g. generating or running migrations directly, outside a container), those service names don't resolve — you need `PG_HOST=localhost` instead, since Postgres's port is mapped to your host. This is why setup instructions specify `PG_HOST=localhost` as an inline override for host-side commands, while `.env` (used by the containers) keeps `PG_HOST=postgres`.

## Data Model

7 tables: `users`, `organizations`, `org_members`, `projects`, `tasks`, `task_assignments`, `comments` — plus `user_sessions` (refresh token tracking).

### Foreign key decisions (CASCADE vs RESTRICT)

| Relationship                             | Behavior | Why                                                                                                                                             |
| ---------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `org_members` → `organizations`, `users` | CASCADE  | Pure junction rows — meaningless without both parents.                                                                                          |
| `projects.org_id` → `organizations`      | RESTRICT | Deleting an org shouldn't silently wipe every project inside it — that's destructive and should require explicit action.                        |
| `tasks.project_id` → `projects`          | CASCADE  | A task cannot exist without its project.                                                                                                        |
| `task_assignments` → `tasks`, `users`    | CASCADE  | Junction row — meaningless without both parents.                                                                                                |
| `comments.task_id` → `tasks`             | CASCADE  | Comments have no meaning without the task they belong to.                                                                                       |
| `comments.user_id` → `users`             | RESTRICT | Deleting a user shouldn't silently erase their historical comments — forces a deliberate decision (e.g. anonymize) instead of silent data loss. |
| `user_sessions.user_id` → `users`        | CASCADE  | A session is meaningless without its user.                                                                                                      |

### Why `org_members` is a separate table, not a column on `users`

A user's organizational membership is **many-to-many with per-pairing metadata**: a user can belong to multiple organizations over time, and their **role** (`org_admin` vs `member`) is specific to _each_ org, not the user globally. A single `org_id`/`role` column on `users` couldn't represent "admin in Org A, member in Org B." The junction table (`org_members`) is the standard relational pattern for this.

### General relationship rule applied throughout the schema

In every one-to-many relationship, the foreign key lives on the "many" side, pointing back to the "one" side — `comments.task_id`, `user_sessions.user_id`, and so on. Something gets its own table (rather than a column on its parent) when it can occur multiple times per parent **and** has its own independent identity/lifecycle.

### Indexes

Based on **read frequency vs. write frequency** per column — an index speeds up reads but adds overhead to every write.

| Table.Column                                         | Justification                                                                                                                                                                                             |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users.email`                                        | Looked up on every login and registration duplicate-check; writes (registrations) are comparatively rare.                                                                                                 |
| `user_sessions.token_hash` (unique)                  | Hit on every `/auth/refresh` call — the highest-frequency read in the system.                                                                                                                             |
| `org_members.(org_id, user_id)` composite            | Hit on membership checks — composite avoids scanning by one column then filtering.                                                                                                                        |
| `projects.org_id`                                    | The core multi-tenant boundary, hit on nearly every request. Writes (project creation) are comparatively rare.                                                                                            |
| `tasks.project_id`, `status`, `priority`, `due_date` | Explicit required filters, plus `status` is used in the dashboard's `GROUP BY`. `status` has the highest write churn — a conscious trade-off, since read frequency (every board view) still outweighs it. |
| `task_assignments.user_id`                           | Backs the "filter tasks by assignee" requirement directly.                                                                                                                                                |
| `comments.task_id`                                   | Comments are always fetched scoped to one task.                                                                                                                                                           |

Deliberately **not** indexed: `task_assignments.assigned_at` — no route filters or sorts by it.

### Soft delete

`projects` and `tasks` use `deleted_at` (nullable timestamp) instead of hard deletes. All list/get queries filter `WHERE deleted_at IS NULL`.

## Authentication & Authorization

### Token strategy

- **Access token**: JWT, 15-minute TTL, payload `{ userId, orgId, role }`.
- **Refresh token**: opaque random UUID (`crypto.randomUUID()`), **not** a JWT. Only a SHA-256 hash is stored in `user_sessions.token_hash` — the raw token is never persisted, mirroring password hashing.

### Why `orgId`/`role` are embedded in the JWT, not looked up per-request

Originally, every request queried `org_members` for org context. This moved into the JWT payload at login/refresh time to avoid a DB round-trip on every request.

**Trade-off, explicitly accepted:** if a user's role changes or they're removed from an org, their _existing_ token still reflects the old state until it expires or refreshes (up to 15 minutes). Standard, widely-accepted in JWT-based systems — not a gap that was missed.

### Handling users with no organization

Registration creates a bare `User` row only. Organizations are provisioned via seed data and grown via an `org_admin` adding members (`POST /organizations/members`). A user with no org can still log in — their JWT carries `orgId: null, role: null`. A separate `requireOrgContext` hook (`src/common/hooks/validateUser.js`, applied to org-scoped routes) rejects with `403` if `orgId` is null — cleanly separating "are you authenticated" from "do you have an active tenant context."

### Multi-tenant isolation

- `org_id` is **never** read from the client. It always comes from `request.orgId`, set by the auth middleware from the verified JWT.
- Every "not found or belongs to another org" case returns a plain `404` — **never** `403`, never a distinguishable message. This prevents an attacker from using error responses to determine whether a resource _exists_ in another org.

### Rate limiting

`/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout` are rate-limited to 10 requests/minute/IP via `@fastify/rate-limit`, backed by **Redis** rather than in-memory counters. An in-memory counter is scoped to a single process — if the API scales to multiple instances behind a load balancer, each instance would undercount the true per-IP rate. Redis provides one shared counter, enforcing the limit correctly regardless of instance count.

## Background Jobs — Task Assignment Notifications

### Flow

1. `POST /tasks/:id/assign` persists the `task_assignments` row.
2. Enqueues a BullMQ job (`{ taskId, userId }` — IDs only) and returns success **without waiting** for the email to send.
3. The **Worker** picks up the job, re-fetches fresh task/user/org data from Postgres, and sends a mocked email.
4. On failure, BullMQ retries 3 times with exponential backoff (1s → 2s → 4s); after retries are exhausted, the job is moved to the Dead-Letter Queue (`notifications-dlq`).
5. `GET /jobs/:id` reports status (`pending`, `active`, `completed`, `failed`) and metadata, checking both the primary `notifications` queue and the Dead-Letter Queue.

### Why the job payload carries IDs, not full data (email, task title, etc.)

Notifications should reflect reality **at send time**, not trigger time — a task could be renamed or reassigned in the seconds between enqueue and processing, especially after a retry. Fetching fresh in the Worker also lets it detect edge cases (task/user deleted since enqueue), which a snapshot payload can't do.

### Consistency strategy: what happens if enqueueing fails

The task assignment is **not** rolled back if enqueueing fails. The database write is the source of truth; the notification is secondary and best-effort. The failure is logged loudly, and the API still returns success. Rolling back a real assignment because a notification failed to queue would sacrifice a core feature for a non-critical side effect.

### Why the Worker needs its own database connection

The Worker is a separate OS process — even though both processes `require()` the same `data-source.js`, each creates its **own connection pool** at runtime; pools are live socket state that can't cross process boundaries. Running 1 API instance + 1 Worker means two separate pools against Postgres, not one shared pool — deliberate, not an oversight. Pool size is capped (`extra.max`) with this in mind; a connection pooler (e.g. PgBouncer) would be the next step at greater scale, not needed here.

## Error Handling

All errors follow one consistent JSON shape, enforced by a single central Fastify error handler:

```json
{
  "error": "Human readable message",
  "code": "MACHINE_READABLE_CODE",
  "details": {}
}
```

Services throw a custom `AppError(message, code, statusCode, details)` rather than plain `Error`s; the central handler catches `AppError` and formats the response. Fastify's own JSON Schema validation errors are caught by the same handler and reformatted into the identical shape (`VALIDATION_ERROR`), so callers never see two different error formats.

## Key Technical Decisions (Summary)

1. **JWT org context embedding** — performance win, explicit 15-minute staleness trade-off on role/org changes.
2. **404, never 403, for cross-org resource access** — prevents leaking whether a resource exists in another tenant.
3. **IDs-only job payloads, fetched fresh in the Worker** — correctness over minor latency savings.
4. **Log-don't-rollback on notification enqueue failure** — the assignment is never sacrificed for the notification.
5. **Redis-backed, not in-memory, rate limiting** — correct under horizontal scaling.
6. **Separate connection pools per process (API, Worker)** — intentional, with a documented next step (PgBouncer) if scale demanded it.
