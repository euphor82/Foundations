/*
 * Foundations sync API — deployed as a Railway Function (Bun runtime).
 * One JSON record per sync code; merges device updates server-side.
 * This file is the source of record for the deployed Function.
 */
import { SQL } from "bun";

const sql = new SQL(Bun.env.DATABASE_URL as string);
await sql`CREATE TABLE IF NOT EXISTS sync (
  code TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const ALLOW = (Bun.env.ALLOW_ORIGINS || "https://euphor82.github.io")
  .split(",").map((s) => s.trim()).filter(Boolean);
const CODE_RE = /^[A-Za-z0-9-]{8,64}$/;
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

export default {
  async fetch(req: Request) {
    const origin = req.headers.get("origin");
    const H = headers(origin);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });

    const url = new URL(req.url);
    if (url.pathname === "/health") return Response.json({ ok: true }, { headers: H });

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
