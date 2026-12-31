# Foundations sync backend

A tiny progress-sync API so the app can keep reading-plan check-offs, streaks,
quiz stats and settings in step across devices with a **sync code** (no account).

**This is deployed as a Railway Function**, not built from this folder — the file
`function.ts` is the exact source that runs on Railway (Bun runtime), kept here
for version control. The app talks to it at the URL baked into `src/lib/sync.ts`.

## How it works
- One row per sync code: `sync(code TEXT PK, data JSONB, updated_at)`.
- Devices sharing a code `POST` their whole `fdn.*` snapshot; the server **merges**
  it into the stored record and returns the merged result — collections are
  unioned (a reading checked on either device stays checked), scalars are
  last-writer-wins, counters take the max. `PUT` replaces (used by Reset so a
  clear propagates). `GET` reads.
- CORS is restricted to the app origin (`ALLOW_ORIGINS`).

## Deploy / update (Railway)
- Project **foundations-sync**: a Postgres database + the `sync-api` Function.
- Env on the Function: `DATABASE_URL=${{Postgres.DATABASE_URL}}`,
  `ALLOW_ORIGINS=https://euphor82.github.io`.
- To change the API, edit `function.ts` and update the Railway Function's code
  (dashboard, or Railway's update-function tool).
