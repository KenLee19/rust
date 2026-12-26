# PadelCourt

Padel court booking and club management system built with Laravel for Rust, PostgreSQL, Inertia v3, React, TypeScript, and Tailwind CSS v4.

## Phase 1: Foundation

- Session authentication with registration, login (throttled), logout, and intended redirects.
- Role-based authorization for `customer`, `admin`, and `staff` accounts, enforced on the backend.
- Shared Inertia props for the signed-in user and backend-computed permissions.
- Customer layout with dashboard and profile management.
- Admin layout with a role-aware overview; staff can view operations, while admin-only capabilities are gated by policy.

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
- `src/http/handlers/` — auth, dashboard, profile, admin, and home handlers.
- `src/http/middleware/` — Inertia shared props and admin access middleware.
- `src/models/user.rs` — `User` model, `Role` enum, factory, and `AdminPolicy`.
- `database/migrations/` — schema migrations, including role and phone columns.
- `database/seeders/` — idempotent demo account seeder.
- `resources/js/` — Inertia pages, layouts, reusable components, types, and utilities.
- `tests/` — feature tests for authentication, authorization, and profile management.
