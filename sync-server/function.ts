// Deployed as the Railway Function "sync-api" in project foundations-sync.
// Kept here for the record — it is NOT built from this repo. To change the
// live service, update the function via Railway (update-function-source-code).
//
// Endpoints:
//   GET  /health                      → { ok: true }
//   GET  /v1/push/key                 → { key }  (VAPID public key)
//   GET  /v1/sync/:code               → { data, updatedAt }
//   POST /v1/sync/:code               → merge incoming snapshot, return merged
//   PUT  /v1/sync/:code               → replace stored snapshot
//   POST /v1/push/subscribe           → upsert a push subscription + reminder time
//   POST /v1/push/unsubscribe         → delete a push subscription
//   POST /v1/push/test                → send a one-off test notification now
//
// Env: DATABASE_URL, ALLOW_ORIGINS, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT.
import { SQL } from "bun";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const webpush: any = require("web-push");

const sql = new SQL(Bun.env.DATABASE_URL as string);
await sql`CREATE TABLE IF NOT EXISTS sync (
  code TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;
await sql`CREATE TABLE IF NOT EXISTS push_subs (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  reminder_time TEXT NOT NULL DEFAULT '20:00',
  tz TEXT NOT NULL DEFAULT 'America/Chicago',
  enabled BOOLEAN NOT NULL DEFAULT true,
  code TEXT,
  last_sent TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const VAPID_PUBLIC = Bun.env.VAPID_PUBLIC_KEY || "";
const VAPID_PRIVATE = Bun.env.VAPID_PRIVATE_KEY || "";
const VAPID_SUBJECT = Bun.env.VAPID_SUBJECT || "mailto:euphor82@gmail.com";
if (VAPID_PUBLIC && VAPID_PRIVATE) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);
}

const ALLOW = (Bun.env.ALLOW_ORIGINS || "https://euphor82.github.io")
  .split(",").map((s) => s.trim()).filter(Boolean);
const CODE_RE = /^[A-Za-z0-9-]{8,64}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const isObj = (v: any) => v && typeof v === "object" && !Array.isArray(v);
const parse = (v: any) => (typeof v === "string" ? JSON.parse(v) : v);

/** Union collections, OR booleans, max numbers, earlier ISO date, else incoming. */
function mergeVal(a: any, b: any): any {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])];
  if (isObj(a) && isObj(b)) {
    const out: any = { ...a };
    for (const k of Object.keys(b)) out[k] = mergeVal(a[k], b[k]);
    return out;
  }
  if (typeof a === "boolean" || typeof b === "boolean") return !!(a || b);
  if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
  if (typeof a === "string" && typeof b === "string") {
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    if (iso.test(a) && iso.test(b)) return a < b ? a : b;
    return b;
  }
  return b;
}

function headers(origin: string | null) {
  const h: Record<string, string> = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
  if (origin && (ALLOW.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin))) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Vary"] = "Origin";
  }
  return h;
}

async function sendPush(sub: { endpoint: string; p256dh: string; auth: string }, payload: any) {
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(payload)
    );
    return { ok: true };
  } catch (e: any) {
    const status = e?.statusCode;
    if (status === 404 || status === 410) {
      await sql`DELETE FROM push_subs WHERE endpoint=${sub.endpoint}`;
      return { ok: false, gone: true };
    }
    return { ok: false, error: String(e?.body || e?.message || e) };
  }
}

export default {
  async fetch(req: Request) {
    const origin = req.headers.get("origin");
    const H = headers(origin);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });

    const url = new URL(req.url);
    if (url.pathname === "/health") return Response.json({ ok: true }, { headers: H });
    if (url.pathname === "/v1/push/key") return Response.json({ key: VAPID_PUBLIC }, { headers: H });

    // ---- Push subscription endpoints ----
    if (url.pathname.startsWith("/v1/push/")) {
      if (req.method !== "POST")
        return Response.json({ error: "method not allowed" }, { status: 405, headers: H });
      let body: any = {};
      try { body = await req.json(); } catch { body = {}; }
      const sub = body?.subscription;
      const endpoint: string = sub?.endpoint || body?.endpoint;
      const p256dh: string = sub?.keys?.p256dh;
      const auth: string = sub?.keys?.auth;

      try {
        if (url.pathname === "/v1/push/subscribe") {
          if (!endpoint || !p256dh || !auth)
            return Response.json({ error: "bad subscription" }, { status: 400, headers: H });
          const time = TIME_RE.test(body?.time) ? body.time : "20:00";
          const tz = typeof body?.tz === "string" && body.tz.length <= 64 ? body.tz : "America/Chicago";
          const enabled = body?.enabled === false ? false : true;
          const code = CODE_RE.test(body?.code) ? body.code : null;
          await sql`INSERT INTO push_subs (endpoint, p256dh, auth, reminder_time, tz, enabled, code, updated_at)
            VALUES (${endpoint}, ${p256dh}, ${auth}, ${time}, ${tz}, ${enabled}, ${code}, now())
            ON CONFLICT (endpoint) DO UPDATE SET
              p256dh=EXCLUDED.p256dh, auth=EXCLUDED.auth, reminder_time=EXCLUDED.reminder_time,
              tz=EXCLUDED.tz, enabled=EXCLUDED.enabled, code=COALESCE(EXCLUDED.code, push_subs.code),
              updated_at=now()`;
          return Response.json({ ok: true }, { headers: H });
        }
        if (url.pathname === "/v1/push/unsubscribe") {
          if (!endpoint) return Response.json({ error: "no endpoint" }, { status: 400, headers: H });
          await sql`DELETE FROM push_subs WHERE endpoint=${endpoint}`;
          return Response.json({ ok: true }, { headers: H });
        }
        if (url.pathname === "/v1/push/test") {
          if (!endpoint || !p256dh || !auth)
            return Response.json({ error: "bad subscription" }, { status: 400, headers: H });
          const r = await sendPush({ endpoint, p256dh, auth }, {
            title: "Foundations",
            body: "Test notification — reminders are working. \u{1F4D6}",
            url: "/Foundations/",
          });
          if (r.ok) return Response.json({ sent: true }, { headers: H });
          return Response.json({ sent: false, error: r.error || (r.gone ? "subscription expired" : "failed") },
            { status: 502, headers: H });
        }
      } catch (e) {
        console.error(e);
        return Response.json({ error: "server error" }, { status: 500, headers: H });
      }
      return Response.json({ error: "not found" }, { status: 404, headers: H });
    }

    // ---- Sync endpoints ----
    const m = url.pathname.match(/^\/v1\/sync\/([^/]+)$/);
    if (!m) return Response.json({ error: "not found" }, { status: 404, headers: H });
    const code = decodeURIComponent(m[1]);
    if (!CODE_RE.test(code)) return Response.json({ error: "invalid code" }, { status: 400, headers: H });

    try {
      if (req.method === "GET") {
        const rows = await sql`SELECT data, updated_at FROM sync WHERE code=${code}`;
        if (!rows.length) return Response.json({ data: {}, updatedAt: null }, { headers: H });
        return Response.json({ data: parse(rows[0].data), updatedAt: rows[0].updated_at }, { headers: H });
      }
      if (req.method === "POST" || req.method === "PUT") {
        let body: any = {};
        try { body = await req.json(); } catch { body = {}; }
        const incoming = isObj(body?.data) ? body.data : {};
        let finalData = incoming;
        if (req.method === "POST") {
          const cur = await sql`SELECT data FROM sync WHERE code=${code}`;
          const stored = cur.length ? parse(cur[0].data) : {};
          finalData = mergeVal(stored, incoming);
        }
        const rows = await sql`INSERT INTO sync (code, data, updated_at)
          VALUES (${code}, ${JSON.stringify(finalData)}::jsonb, now())
          ON CONFLICT (code) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
          RETURNING data, updated_at`;
        return Response.json({ data: parse(rows[0].data), updatedAt: rows[0].updated_at }, { headers: H });
      }
      return Response.json({ error: "method not allowed" }, { status: 405, headers: H });
    } catch (e) {
      console.error(e);
      return Response.json({ error: "server error" }, { status: 500, headers: H });
    }
  },
};
