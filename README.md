# PadelCourt

Padel court booking and club management system built with Laravel for Rust, PostgreSQL, Inertia v3, React, TypeScript, and Tailwind CSS v4.

## Phase 1: Foundation

- Session authentication with registration, login (throttled), logout, and intended redirects.
- Role-based authorization for `customer`, `admin`, and `staff` accounts, enforced on the backend.
- Shared Inertia props for the signed-in user and backend-computed permissions.
- Customer layout with dashboard and profile management.
- Admin layout with a role-aware overview; staff can view operations, while admin-only capabilities are gated by policy.

## Phase 2: Venue & Court

- Venue CRUD with slug, address, contact, timezone, and active status.
- Court CRUD with venue assignment, unique codes, hourly prices, and `active`/`inactive`/`maintenance` status.
- Court photo uploads stored on the public disk and served from `/storage`, with delete cleanup.
- Shared facility catalog linked to courts through a `court_facility` join table.
- Weekly operating hours per venue, stored as minute-of-day windows per weekday.
- Court closures for maintenance or events, stored as UTC timestamps parsed in the venue's timezone.
- Pricing rules per court/day/time window with effective date ranges.
- Admin console with real counts on the dashboard and live navigation for venues, courts, facilities, pricing, hours, and closures.

## Local setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL` for your PostgreSQL database.
2. Generate an application key, run migrations, and seed demo accounts:

   ```sh
   cargo run -- key:generate
   cargo run -- migrate --seed
   ```

3. Install frontend dependencies and start the app:

   ```sh
   npm ci
   npm run dev
   ```

The app is served at `http://localhost:8000` by default.

### Demo accounts

Seeding creates three accounts, all with password `password`:

| Role     | Email                      |
| -------- | -------------------------- |
| Admin    | `admin@padelcourt.test`    |
| Staff    | `staff@padelcourt.test`    |
| Customer | `customer@padelcourt.test` |

## Checks

```sh
cargo test
cargo fmt --check
npm run types:check
npm run check
npm run build
```

## Structure

- `src/app.rs` — application configuration, migrations, auth guard, middleware, and error rendering.
- `src/routes/web.rs` — public, guest-only, authenticated, and admin route groups.
- `src/http/handlers/` — auth, dashboard, profile, admin, and venue/court resource handlers (venues, courts, court photos, facilities, operating hours, closures, pricing rules).
- `src/http/middleware/` — Inertia shared props and admin access middleware.
- `src/models/` — models with factories and policies: `User`, `Venue`, `Court`, `CourtImage`, `Facility`, `OperatingHour`, `CourtClosure`, and `PricingRule`.
- `database/migrations/` — schema migrations, including role/phone columns and the venue/court tables.
- `database/seeders/` — idempotent demo seeder covering accounts, one venue, courts, facilities, weekly hours, and base pricing rules.
- `resources/js/` — Inertia pages, layouts, reusable components, types, and utilities.
- `tests/` — feature tests for authentication, authorization, profile management, and the Phase 2 venue/court modules.
