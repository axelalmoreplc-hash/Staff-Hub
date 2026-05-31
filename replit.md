# Macco's Restaurant

Staff directory, portal, and admin panel for Macco's Restaurant — a Roblox restaurant community.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite + Tailwind + shadcn/ui

## Where things live

- `lib/db/src/schema/` — Drizzle schema (source of truth for DB shape)
  - `staff.ts` — staff table (includes portal stat columns: shiftsCompleted, trainingsCompleted, awardsEarned, warningCount, timezone, favoriteRole)
  - `events.ts` — events table (title, description, date, location, createdBy)
  - `portal-requests.ts` — LOA / promotion / issue requests from staff
  - `settings.ts`, `announcements.ts`
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `artifacts/api-server/src/routes/` — Express route handlers
  - `staff.ts`, `portal.ts`, `admin-events.ts`, `settings.ts`, `announcements.ts`
- `artifacts/staff-site/src/pages/` — React pages
  - `admin.tsx` — admin panel (staff, announcements, settings, events, requests tabs)
  - `portal-dashboard.tsx` — staff portal (overview, profile, actions, recognition, resources)

## Architecture decisions

- **Contract-first API**: OpenAPI spec → Orval codegen → typed React Query hooks + Zod validators. Never hand-write fetch calls on the client.
- **Session-based portal auth**: Staff log in with username + password stored in the `staff` table. Session stored server-side via express-session. Admin uses Discord OAuth.
- **Admin routes use plain fetch**: Admin-facing mutations (events, requests) use direct `fetch()` rather than generated hooks, matching the existing allowlist pattern.
- **`createdAt` serialization**: Drizzle returns `Date` objects; all route serializers call `.toISOString()` explicitly before JSON responses.
- **Express 5 wildcards**: Catch-all routes use `/{*splat}` syntax; `req.params.id` may be `string | string[]` — always guard with `Array.isArray`.

## Product

- **Public staff directory** (`/`) — searchable/filterable list of all staff members with role badges and social links
- **Staff portal** (`/portal`) — password-protected dashboard with 5 tabs:
  - *Overview*: stat cards, announcements feed, upcoming events
  - *Profile*: view personal profile info
  - *Actions*: submit LOA / promotion / issue requests; view request history
  - *Recognition*: spotlighted staff leaderboard
  - *Resources*: configurable links (handbook, training guide, rulebook, Discord, application form)
- **Admin panel** (`/admin`) — Discord OAuth protected; manage staff, announcements, settings, events, and staff requests

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm run typecheck:libs` then `pnpm --filter @workspace/api-spec run codegen` after editing `openapi.yaml` — in that order.
- Settings keys for portal resources: `staff_handbook_url`, `training_guide_url`, `rulebook_url`, `discord_staff_url`, `application_form_url`.
- Portal session fields: `staffId`, `oauthState`, `adminDiscordId`, `adminDiscordUsername`, `adminDiscordAvatar`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
