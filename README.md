# HR Leave & Manpower (Modular)

A modular HR web application for employee leave management and manpower monitoring.

## Features

- User Management: Add, edit, delete employees (name, department, position, start date).
- Leave Management: Request/approve/reject; manager/admin approvals.
- Dashboard: Leave trends, manpower by department, key metrics.
- Manpower Monitoring: Real-time snapshot by department (polling).
- Reports: Monthly summary, CSV/PDF export.
- Audit Log: Actions recorded for approvals and changes.
- Policies: Configurable leave types and allowances.
- Roles: Admin (all), Manager (dept approvals + manage users), Employee (self-service).
- Responsive UI with shadcn/ui sidebar and components.

## Tech

- Next.js App Router with Route Handlers (REST-like API).
- In-memory DB adapter by default; easily swap to Postgres (Neon).
- JWT-based auth (set JWT_SECRET).
- Recharts for charts.

## Setup

1. Install and run:
   - pnpm i
   - pnpm dev

2. Authentication:
   - Demo users:
     - admin@acme.test / password (Admin)
     - mgr@acme.test / password (Manager)
     - dev1@acme.test / password (Employee)

3. Environment (server-side):
   - JWT_SECRET = "your-long-random-secret"
   - DATABASE_URL = "postgresql://..." (optional to implement Postgres adapter)

In this preview, env vars work on the server only.

## API (selected)

- POST /api/auth/login { email, password } -> { token }
- GET /api/auth/me -> current user
- GET /api/users
- POST /api/users (admin/manager)
- PUT /api/users/:id (admin/manager)
- DELETE /api/users/:id (admin/manager)
- GET /api/leave
- POST /api/leave (employee)
- POST /api/leave/:id/approve (manager/admin)
- POST /api/leave/:id/reject (manager/admin)
- GET /api/policies
- PUT /api/policies (admin)
- GET /api/manpower
- GET /api/reports/trend
- GET /api/reports/summary?year=YYYY&month=MM
- GET /api/reports/export?year=YYYY&month=MM&format=csv|pdf

Send Authorization: Bearer <token> in headers.

## Database

- Default: in-memory via lib/db/memory.ts with seed data.
- Postgres: add a Neon adapter (lib/db/postgres.ts) using @neondatabase/serverless and switch getDB().

## Security & Performance

- JWT roles, input validation with zod, minimal exposed data.
- Server-side route handlers; client fetch with auth header.
- Rate limiting & CSRF can be added at the API gateway/reverse proxy.
- For realtime, prefer Postgres NOTIFY/LISTEN (Neon) or Upstash/Ably.

## Extensibility

- Modules: auth, users, leave, policies, reports, audit. Add new HR modules under lib/db + app/api + pages.
- Feature flags: abstracted data layer; add caches, background jobs, or webhooks.
- Notifications: integrate email/SMS or Slack for approvals.

## Scripts

- Add /scripts SQL migrations for Postgres when you introduce DATABASE_URL.
