# Foundations sync + reminders backend

A tiny progress-sync API so the app can keep reading-plan check-offs, streaks,
quiz stats and settings in step across devices with a **sync code** (no account),
plus **daily reading reminders** delivered by Web Push.

**This is deployed as Railway Functions**, not built from this folder — the files
`function.ts` (the `sync-api` HTTP service) and `push-cron.ts` (the reminder
scheduler) are the exact sources that run on Railway (Bun runtime), kept here for
version control. The app talks to `sync-api` at the URL baked into
`src/lib/sync.ts` and `src/lib/push.ts`.

## How it works
- One row per sync code: `sync(code TEXT PK, data JSONB, updated_at)`.
- Devices sharing a code `POST` their whole `fdn.*` snapshot; the server **merges**
  it into the stored record and returns the merged result — collections are
  unioned (a reading checked on either device stays checked), scalars are
  last-writer-wins, counters take the max. `PUT` replaces (used by Reset so a
  clear propagates). `GET` reads.
- CORS is restricted to the app origin (`ALLOW_ORIGINS`).

## Reminders (Web Push)
- `push_subs(endpoint PK, p256dh, auth, reminder_time, tz, enabled, code, last_sent)`
  stores each device's push subscription and chosen daily time (local, with its
  IANA timezone).
- The app (`src/lib/push.ts` + the service worker `src/sw.ts`) asks permission,
  subscribes with the VAPID **public** key, and registers via `POST /v1/push/subscribe`.
  `/v1/push/test` sends an immediate test; `/v1/push/unsubscribe` removes a device.
- `push-cron.ts` runs every 15 minutes: for each enabled sub it works out the
  local time/date, and if the current time is within 20 minutes after the chosen
  reminder time and nothing was sent today, it sends the reminder and records the
  date (once per day). Expired subscriptions (404/410) are pruned.
- **iOS/iPadOS:** push only works for the app added to the Home Screen (installed
  PWA), never a Safari tab — the Settings card detects this and guides the user.

## Deploy / update (Railway)
- Project **foundations-sync**: a Postgres database + the `sync-api` Function +
  the `push-cron` Function (cron schedule `*/15 * * * *`).
- Env on `sync-api`: `DATABASE_URL=${{Postgres.DATABASE_URL}}`,
  `ALLOW_ORIGINS=https://euphor82.github.io`, and
  `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT`.
- Env on `push-cron`: the same `DATABASE_URL` + the three `VAPID_*` vars.
- The VAPID **public** key is also baked into `src/lib/push.ts` (public-safe).
  The **private** key lives only in Railway env vars — never commit it.
- To change a Function, edit its `.ts` here and update the Railway Function's
  code (dashboard, or Railway's update-function tool).
