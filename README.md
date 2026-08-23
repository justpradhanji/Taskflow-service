# TaskFlow — Backend

A lightweight multi-tenant project management backend. Users belong to organizations, create projects, manage tasks, assign work, and receive background email notifications on assignment.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for system design, component breakdown, and key technical decisions.

## Tech Stack

| Layer         | Choice                                     |
| ------------- | ------------------------------------------ |
| Language      | Node.js (plain JavaScript)                 |
| Web framework | Fastify                                    |
| Database      | PostgreSQL 15                              |
| ORM           | TypeORM                                    |
| Job Queue     | Redis 7 + BullMQ                           |
| Auth          | JWT (access tokens), opaque refresh tokens |
| Containers    | Docker Compose                             |
| API Docs      | Swagger (`@fastify/swagger` + UI)          |

## Services

Docker Compose runs four services together:

- **api** — Fastify HTTP server (entry point: `src/index.js`)
- **worker** — BullMQ job processor (entry point: `src/worker.js`)
- **postgres** — PostgreSQL 15 (`postgres:15-alpine`)
- **redis** — Redis 7 (`redis:7-alpine`, used by BullMQ queue, DLQ, and rate-limiter)

## Prerequisites

- Docker and Docker Compose
- Node.js 20+ (only needed if running scripts like migrations outside Docker)

## Setup

### 1. Clone and configure environment

```bash
git clone <REPO_URL_PLACEHOLDER>
cd taskflow-service
cp .env.example .env
```

Edit `.env` and set real values, especially:

- `PG_PASSWORD`
- `JWT_ACCESS_SECRET`

### 2. Start the stack

```bash
docker compose up --build
```

This starts `api`, `worker`, `postgres`, and `redis` together on a shared Docker network. The API defaults to listening on port `8080` (or `PORT` specified in `.env`).

### 3. Run database migrations

Migrations run against Postgres, which must already be up (via the compose command above). From your host machine (not inside a container):

```bash
PG_HOST=localhost npm run migration:run
```

> **Note:** `PG_HOST=localhost` is required here specifically because you're running this command on your host machine, not inside Docker's network — `PG_HOST=postgres` (the value in `.env`) only resolves _inside_ the Docker network. See [ARCHITECTURE.md](./ARCHITECTURE.md#local-tooling-vs-docker-networking) for details.

### 4. Seed the database

```bash
PG_HOST=localhost npm run seed
```

> **Seed script details:** The seed script (`src/scripts/seed.js`) populates 2 organizations (`Acme Corp`, `Stark Tech`), 5 users (`Alice Admin`, `Bob Member`, `Charlie Admin`, `David Member`, `Eve FreeUser`), and organization memberships with roles (`org_admin` / `member`), using default password `Password123!`.

## Environment Variables

| Variable            | Description                                                                 | Default / Example                  |
| ------------------- | --------------------------------------------------------------------------- | ---------------------------------- |
| `NODE_ENV`          | `DEV` or `PROD` — controls TypeORM query logging and Fastify logging        | `DEV`                              |
| `PORT`              | Port the API listens on                                                     | `8080`                             |
| `PG_HOST`           | Postgres host — `postgres` inside Docker, `localhost` for host-side tooling | `postgres`                         |
| `PG_PORT`           | Postgres port                                                               | `5432`                             |
| `PG_USER`           | Postgres username                                                           | `postgres`                         |
| `PG_PASSWORD`       | Postgres password                                                           | `postgres`                         |
| `PG_DB`             | Postgres database name                                                      | `taskflow_db`                      |
| `REDIS_HOST`        | Redis host — `redis` inside Docker, `localhost` for host-side tooling       | `redis`                            |
| `REDIS_PORT`        | Redis port                                                                  | `6379`                             |
| `JWT_ACCESS_SECRET` | Signing secret for access tokens                                            | `your_super_secret_jwt_access_key` |

## API Documentation

Once the API is running:

- **Swagger UI:** [http://localhost:8080/docs](http://localhost:8080/docs) — browse and try every endpoint interactively. Protected routes show a lock icon; click **Authorize** and paste an access token (from `/auth/login`) to unlock "Try it out" on them.
- **Postman collection:** import via **Import → Link**, using `http://localhost:8080/docs/json`. This is the raw OpenAPI spec — Postman converts it into a full collection with all routes, schemas, and auth pre-configured.

## Running / Testing

Automated test runners are not currently configured in `package.json`. End-to-end API verification and testing can be conducted using Swagger UI (`/docs`) or the imported OpenAPI spec in Postman.

## Job Status Endpoint

Background email notifications are processed asynchronously by the `worker` service. Check a job's status:

```http
GET /jobs/:id
```

Returns `pending`, `active`, `completed`, or `failed`, along with job metadata. The endpoint checks both the primary `notifications` queue and the Dead-Letter Queue (`notifications-dlq`).

## Project Structure

```
src/
  auth/                — register, login, refresh, logout (routes, controllers, schemas, user-session entity, services, token utils)
  comment/             — task-scoped comments (routes, controllers, entity, schemas, services)
  common/
    errors/            — AppError class
    hooks/             — validateUser (JWT auth verification, requireOrgContext, requireOrgAdmin)
    plugins/           — error-handler, rate-limitter (backed by Redis)
    schema/            — shared Swagger error & security schemas
  config/              — TypeORM DataSource, logger config, Swagger config
  migrations/          — TypeORM database migrations
  notification/        — BullMQ queue, DLQ setup, processor, worker notification routes (/jobs/:id)
  organization/        — organizations & org_members (entities, routes, controllers, schemas, services)
  project/             — org-scoped project CRUD & dashboard (routes, controllers, entity, schemas, services)
  scripts/             — seed.js database seeding script
  task/                — org-scoped task CRUD, task assignments, filters, pagination (routes, controllers, entities, schemas, services)
  user/                — User entity, controllers, services
  index.js             — Fastify API server entry point
  worker.js            — Worker entry point (separate background process)
```

## Known Limitations / Deliberate Trade-offs

See [ARCHITECTURE.md](./ARCHITECTURE.md#key-technical-decisions) for the full reasoning behind each of these:

- Org/role changes take effect on next token refresh (up to 15 minutes), not instantly — a standard trade-off of embedding org context in the JWT.
- Notification delivery is best-effort: if enqueueing a job fails, the task assignment is **not** rolled back — it's logged as an operational issue instead.
- `GET /jobs/:id` is not org-scoped (job IDs are Redis-generated UUIDs and not guessable/enumerable in practice) — documented simplification, not an oversight.
