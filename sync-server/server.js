'use strict'
/*
 * Foundations progress-sync API.
 *
 * One JSON record per sync code. Devices that share a code read/write the same
 * record; the server MERGES updates so two devices never clobber each other's
 * check-offs (collections are unioned; scalars are last-writer-wins).
 *
 * Endpoints (JSON):
 *   GET    /v1/sync/:code   -> { data, updatedAt }
 *   POST   /v1/sync/:code   -> merge body.data into the stored record, returns merged
 *   PUT    /v1/sync/:code   -> REPLACE the stored record with body.data (used by Reset)
 *   GET    /health          -> ok
 *
 * Env: DATABASE_URL (Railway Postgres), ALLOW_ORIGINS (comma list), PORT.
 */
const http = require('http')
const { Pool } = require('pg')

const DATABASE_URL = process.env.DATABASE_URL || ''
const useSsl = DATABASE_URL && !/railway\.internal/.test(DATABASE_URL)
const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
})

const ALLOW_ORIGINS = (process.env.ALLOW_ORIGINS ||
  'https://euphor82.github.io').split(',').map((s) => s.trim()).filter(Boolean)
const CODE_RE = /^[A-Za-z0-9-]{8,64}$/
const MAX_BODY = 512 * 1024 // 512 KB

async function init() {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS sync (
       code TEXT PRIMARY KEY,
       data JSONB NOT NULL DEFAULT '{}'::jsonb,
       updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
     )`,
  )
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)

/** Merge two snapshots: union arrays & object keys; OR booleans; max numbers;
 *  earlier ISO date for date strings; else incoming (b) wins. */
function mergeVal(a, b) {
  if (a === undefined) return b
  if (b === undefined) return a
  if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])]
  if (isObj(a) && isObj(b)) {
    const out = { ...a }
    for (const k of Object.keys(b)) out[k] = mergeVal(a[k], b[k])
    return out
  }
  if (typeof a === 'boolean' || typeof b === 'boolean') return !!(a || b)
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b)
  if (typeof a === 'string' && typeof b === 'string') {
    const iso = /^\d{4}-\d{2}-\d{2}$/
    if (iso.test(a) && iso.test(b)) return a < b ? a : b
    return b
  }
  return b
}

function cors(req, res) {
  const origin = req.headers.origin
  if (origin && (ALLOW_ORIGINS.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Max-Age', '86400')
}

function json(res, code, obj) {
  const body = JSON.stringify(obj)
  res.writeHead(code, { 'Content-Type': 'application/json' })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BODY) { reject(new Error('too large')); req.destroy() }
      else chunks.push(c)
    })
    req.on('end', () => {
      if (!chunks.length) return resolve({})
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))) }
      catch { reject(new Error('bad json')) }
    })
    req.on('error', reject)
  })
}

const server = http.createServer(async (req, res) => {
  cors(req, res)
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end() }

  const url = new URL(req.url, 'http://x')
  if (url.pathname === '/health') return json(res, 200, { ok: true })

  const m = url.pathname.match(/^\/v1\/sync\/([^/]+)$/)
  if (!m) return json(res, 404, { error: 'not found' })
  const code = decodeURIComponent(m[1])
  if (!CODE_RE.test(code)) return json(res, 400, { error: 'invalid code' })

  try {
    if (req.method === 'GET') {
      const r = await pool.query('SELECT data, updated_at FROM sync WHERE code=$1', [code])
      if (!r.rows.length) return json(res, 200, { data: {}, updatedAt: null })
      return json(res, 200, { data: r.rows[0].data, updatedAt: r.rows[0].updated_at })
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      let body
      try { body = await readBody(req) } catch (e) {
        return json(res, e.message === 'too large' ? 413 : 400, { error: e.message })
      }
      const incoming = isObj(body && body.data) ? body.data : {}

      if (req.method === 'PUT') {
        const r = await pool.query(
          `INSERT INTO sync (code, data, updated_at) VALUES ($1, $2, now())
           ON CONFLICT (code) DO UPDATE SET data=$2, updated_at=now()
           RETURNING data, updated_at`,
          [code, incoming],
        )
        return json(res, 200, { data: r.rows[0].data, updatedAt: r.rows[0].updated_at })
      }

      // POST: merge into stored
      const cur = await pool.query('SELECT data FROM sync WHERE code=$1', [code])
      const stored = cur.rows.length ? cur.rows[0].data : {}
      const merged = mergeVal(stored, incoming)
      const r = await pool.query(
        `INSERT INTO sync (code, data, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (code) DO UPDATE SET data=$2, updated_at=now()
         RETURNING data, updated_at`,
        [code, merged],
      )
      return json(res, 200, { data: r.rows[0].data, updatedAt: r.rows[0].updated_at })
    }

    return json(res, 405, { error: 'method not allowed' })
  } catch (e) {
    console.error(e)
    return json(res, 500, { error: 'server error' })
  }
})

init()
  .then(() => server.listen(process.env.PORT || 3000, () => console.log('sync up')))
  .catch((e) => { console.error('init failed', e); process.exit(1) })
