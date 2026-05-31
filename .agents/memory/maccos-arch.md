---
name: Macco's Restaurant architecture
description: Non-obvious decisions and sharp edges for the Macco's Restaurant staff site + API
---

## Session fields
Portal: `staffId`. Admin Discord OAuth: `adminDiscordId`, `adminDiscordUsername`, `adminDiscordAvatar`. Also `oauthState` for CSRF.

## createdAt serialization
Drizzle returns `Date` objects. Every route serializer must call `.toISOString()` explicitly before responding — do NOT rely on JSON.stringify auto-conversion.

## Express 5 wildcards
Catch-all routes: `/{*splat}` syntax. `req.params.id` is typed `string | string[]` — always guard with `Array.isArray` before using as a string.

## Admin routes use plain fetch
Admin-facing mutations (events, requests, allowlist) use `fetch()` directly rather than generated Orval hooks. Only portal + public endpoints use generated hooks.

## Codegen order
Always: `pnpm run typecheck:libs` first, then `pnpm --filter @workspace/api-spec run codegen`. Never reverse the order.

## Settings keys for portal resources
`staff_handbook_url`, `training_guide_url`, `rulebook_url`, `discord_staff_url`, `application_form_url`

**Why:** These are free-form URL settings stored in the `settings` table, read by the Resources tab of the portal dashboard.
