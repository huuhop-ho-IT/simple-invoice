# SimpleInvoice

A full-stack invoice management web application built as a take-home assessment. It provides secure authentication, paginated invoice listing with search/filter/sort, invoice detail view, and invoice creation — all running from a single `docker compose up`.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React, TypeScript, Ant Design |
| Backend | NestJS, TypeScript, DDD + module architecture |
| Database | PostgreSQL 16, Prisma ORM |
| Auth | JWT (passport-jwt) |
| Containerisation | Docker, Docker Compose |

---

## Project Structure

```
simple-invoice/
├── frontend/               # Next.js React application (port 3000)
│   ├── src/
│   │   ├── app/            # App Router pages
│   │   │   ├── (protected)/# Authenticated routes (invoices)
│   │   │   └── login/      # Login page
│   │   ├── hooks/          # Auth context
│   │   ├── lib/            # API client, utilities
│   │   └── types/          # TypeScript interfaces
│   └── ...
├── backend/                # NestJS API (port 3001)
│   ├── src/
│   │   ├── domain/         # Entities and repository interfaces (DDD)
│   │   ├── application/    # Use cases and business logic
│   │   ├── infrastructure/ # Prisma repositories, JWT strategy
│   │   ├── presentation/   # HTTP controllers and DTOs
│   │   ├── modules/        # NestJS module wiring
│   │   └── common/         # Filters, guards, decorators
│   ├── prisma/             # Schema and seed script
│   └── test/               # E2E tests
├── docker-compose.yml
└── README.md
```

### Architecture decision — Customer embedded in Invoice

Customer fields are embedded directly into the `Invoice` table (`customerFullname`, `customerEmail`, etc.) rather than a separate `customers` table. This eliminates an unnecessary JOIN for every invoice query. Since each invoice belongs to exactly one customer snapshot and no "customer history" or re-use logic is required, the embedded approach is both simpler and faster.

---

## Quick Start — Docker (Recommended)

**Prerequisites:** Docker Desktop installed and running.

```bash
# 1. Clone the repository
git clone <repo-url>
cd simple-invoice

# 2. Create the environment file from the pre-filled example
cp .env.example .env
# .env.example ships with safe local-only defaults so no manual editing is needed.
# In a real deployment, replace POSTGRES_PASSWORD and JWT_SECRET with strong secrets.

# 3. Start everything — db, migrations, seed, backend, frontend
docker compose up --build
```

The seed runs automatically on first boot and is **idempotent** — subsequent `docker compose up` restarts will not wipe any data you created.

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:3001 |
| Swagger Docs | http://localhost:3001/api/docs |

---

## Local Development (Without Docker)

### Prerequisites

- Node.js ≥ 18
- PostgreSQL 16 running locally (or via `docker compose up db`)

### Backend

```bash
cd backend

# Install dependencies
npm install

# Copy env and configure
cp .env.example .env
# Edit DATABASE_URL if your Postgres settings differ

# Generate Prisma client and run migrations
npx prisma migrate dev --name init

# Seed the database
npm run seed

# Start the dev server
npm run start:dev
```

Backend runs at **http://localhost:3001**  
Swagger UI at **http://localhost:3001/api/docs**

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy env
cp .env.example .env.local

# Start Next.js dev server
npm run dev
```

Frontend runs at **http://localhost:3000**

---

## Default Login Credentials

| Field | Value |
|---|---|
| Email | `admin@simpleinvoice.com` |
| Password | `Admin@123` |

These credentials are seeded by `npm run seed` (or the Docker startup sequence).

---

## Database Seed

The seed script populates:
- 1 default admin user (`admin@simpleinvoice.com` / `Admin@123`)
- 1 exact record from the assessment mock dataset (Invoice `IV1780488206995`)
- 40 additional generated invoices with varied statuses, dates, and amounts

```bash
# Backend directory
npm run seed
```

> Note: The seed script is idempotent — it checks whether data already exists and skips if so. Safe to re-run without losing data.
> With Docker, seed already runs on backend startup (`docker compose up`), so you usually do not need `npm run seed` afterwards. Running it again is harmless and will skip.
> If you still want to verify the seed command yourself (as required by the brief): `cd backend && npm run seed` — against the same Postgres on `localhost:5432`.

---

## Running Tests

### Backend unit + integration tests

```bash
cd backend
npm test              # unit tests
npm run test:cov      # with coverage report
npm run test:e2e      # end-to-end (requires running DB)
```

Key tests covered:
- `invoice-calculator.spec.ts` — subtotal, tax, discount, balance calculations
- `create-invoice.use-case.spec.ts` — due date validation, duplicate invoice number, draft status
- `invoice.entity.spec.ts` — overdue derivation logic
- `invoices.e2e-spec.ts` — full login → create → list → detail workflow

### Frontend tests

```bash
cd frontend
npm test
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | ✗ | Login, returns JWT |
| GET | `/auth/me` | ✓ | Get current user profile |
| GET | `/invoices` | ✓ | List invoices (search, filter, sort, pagination) |
| GET | `/invoices/:id` | ✓ | Get invoice detail |
| POST | `/invoices` | ✓ | Create new invoice |

### GET /invoices query parameters

| Parameter | Type | Description |
|---|---|---|
| `page` | number | Page number (default: 1) |
| `pageSize` | number | Records per page (default: 10) |
| `sortBy` | string | `invoiceDate`, `dueDate`, or `totalAmount` |
| `ordering` | string | `ASC` or `DESC` |
| `status` | string | `draft`, `pending`, `paid`, or `overdue` |
| `keyword` | string | Partial, case-insensitive search on invoice number or customer name |
| `fromDate` | string | Filter invoices on/after this date (YYYY-MM-DD) |
| `toDate` | string | Filter invoices on/before this date (YYYY-MM-DD) |

---

## Exposed Ports

| Service | Port |
|---|---|
| Frontend (Next.js) | 3000 |
| Backend (NestJS) | 3001 |
| PostgreSQL | 5432 |

---

## Environment Variables

All environment-specific values are managed via `.env` files — nothing is hardcoded in the codebase.

### Root `.env` (used by `docker compose`)

| Variable | Description |
|---|---|
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `POSTGRES_DB` | Database name |
| `BACKEND_PORT` | API server port (default `3001`) |
| `JWT_SECRET` | Secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | Token expiry in seconds (default `3600`) |
| `CORS_ORIGIN` | Allowed frontend origin |
| `FRONTEND_PORT` | Frontend port (default `3000`) |
| `NEXT_PUBLIC_API_URL` | Backend API URL visible to the browser |

### Backend `backend/.env` (local dev without Docker)

Same keys as above scoped to the backend service — see `backend/.env.example`.

### Frontend `frontend/.env.local` (local dev without Docker)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |

---

## Assumptions & Design Decisions

1. **Customer embedded in Invoice** — see Architecture section above.
2. **Overdue is never persisted** — it is derived at read time: `status != 'paid' AND dueDate < today`. The DB stores only `draft`, `pending`, `paid`.
3. **One line item per invoice** — the data model (`InvoiceItem` table) supports multiple items for future extensibility, but the create form and business logic enforce exactly one item per the assessment spec.
4. **Total calculation is server-side** — `subTotal = qty × rate`, `tax = subTotal × taxPct/100`, `total = subTotal + tax − discount`. The frontend never pre-calculates.
5. **Invoice number uniqueness** — enforced at both the DB level (UNIQUE constraint on `invoiceNumber`) and the application level (checked before insert, returns 409 Conflict).
6. **Due date ≥ invoice date** — validated server-side; returns a structured 400 error.
7. **Responsive design** — Ant Design's responsive grid (`Row`/`Col` with `xs`/`sm`/`md` breakpoints) is used throughout; the app is fully usable on mobile.

---

## Known Limitations

- No invoice edit/delete functionality (not required by the spec).
- No refresh token flow — the JWT access token expires and the user must log in again.
- E2E tests require a live database. They should be run against a test database with an isolated seed.
- Index hints (`@@index` on `invoiceDate`, `dueDate`, `totalAmount`) are defined in the schema for future performance at scale. With 20–50 records they have no measurable impact.
