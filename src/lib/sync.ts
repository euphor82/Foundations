/* Cross-device progress sync.
 *
 * Devices that share a sync code read/write the same record on the sync API,
 * which MERGES updates server-side so check-offs are never clobbered. This
 * module snapshots all `fdn.*` state, pushes it (merge), and applies whatever
 * comes back — on app start, on focus, after local changes (debounced), and on
 * a slow interval. All sync settings live under `sync.*` and are never synced. */
import { store } from './store'

const BASE = 'https://sync-api-production-91baee46.up.railway.app'
const PREFIX = 'fdn.'
const CODE_RE = /^[A-Za-z0-9-]{8,64}$/

let applying = false
let pushTimer: number | undefined
let pollTimer: number | undefined
let started = false

export interface SyncStatus {
  on: boolean
  code: string
  lastAt: number | null
  busy?: boolean
  error?: string
}

function snapshot(): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k || !k.startsWith(PREFIX)) continue
      const suf = k.slice(PREFIX.length)
      if (suf.startsWith('sync.')) continue
      const raw = localStorage.getItem(k)
      if (raw == null) continue
      try { out[suf] = JSON.parse(raw) } catch { out[suf] = raw }
    }
  } catch { /* ignore */ }
  return out
}

function applySnapshot(data: Record<string, unknown>) {
  applying = true
  try { for (const [k, v] of Object.entries(data || {})) store.set(k, v) }
  finally { applying = false }
}

export const syncCode = () => store.get<string>('sync.code', '')
export const syncEnabled = () => !!syncCode() && store.get<boolean>('sync.on', false)
export const syncStatus = (): SyncStatus => ({
  on: syncEnabled(), code: syncCode(), lastAt: store.get<number | null>('sync.lastAt', null),
})

function emit(extra?: Partial<SyncStatus>) {
  try { window.dispatchEvent(new CustomEvent('fdn:sync-status', { detail: { ...syncStatus(), ...extra } })) } catch { /* ignore */ }
}

/** A readable, unambiguous code like FND-7K2P-9QX4-R3M8. */
export function newCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const grp = () => Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
  return `FND-${grp()}-${grp()}-${grp()}`
}

export function normalizeCode(raw: string): string | null {
  const c = raw.trim().toUpperCase()
  return CODE_RE.test(c) ? c : null
}

async function req(method: string, body?: unknown) {
  const code = syncCode()
  if (!code) throw new Error('no code')
  const res = await fetch(`${BASE}/v1/sync/${encodeURIComponent(code)}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error('sync ' + res.status)
  return res.json()
}

export async function syncNow() {
  if (!syncEnabled()) return
  emit({ busy: true })
  try {
    const { data } = await req('POST', { data: snapshot() })
    applySnapshot(data)
    store.set('sync.lastAt', Date.now())
    emit({ busy: false })
  } catch (e: unknown) {
    emit({ busy: false, error: e instanceof Error ? e.message : 'sync failed' })
  }
}

/** Replace the remote record with this device's state (used by Reset, so a
 *  clear propagates instead of being merged back in). */
export async function replaceRemote() {
  if (!syncEnabled()) return
  try { await req('PUT', { data: snapshot() }); store.set('sync.lastAt', Date.now()); emit() } catch { /* ignore */ }
}

export async function enableSync(code: string) {
  const c = normalizeCode(code)
  if (!c) throw new Error('invalid code')
  store.set('sync.code', c)
  store.set('sync.on', true)
  emit()
  startAuto()
  await syncNow()
}

export function disableSync() {
  store.set('sync.on', false)
  stopAuto()
  emit()
}

function onStore(e: Event) {
  const key = (e as CustomEvent).detail?.key
  if (typeof key === 'string' && key.startsWith('sync.')) return
  if (applying) return
  window.clearTimeout(pushTimer)
  pushTimer = window.setTimeout(() => { syncNow() }, 1500)
}
const onVisible = () => { if (document.visibilityState === 'visible') syncNow() }
const onReplace = () => { replaceRemote() }

function startAuto() {
  window.addEventListener('fdn:store', onStore)
  document.addEventListener('visibilitychange', onVisible)
  window.addEventListener('fdn:sync-replace', onReplace)
  window.clearInterval(pollTimer)
  pollTimer = window.setInterval(() => { if (document.visibilityState === 'visible') syncNow() }, 60000)
}
function stopAuto() {
  window.removeEventListener('fdn:store', onStore)
  document.removeEventListener('visibilitychange', onVisible)
  window.removeEventListener('fdn:sync-replace', onReplace)
  window.clearInterval(pollTimer)
}

/** Call once at app start. */
export function initSync() {
  if (started) return
  started = true
  if (syncEnabled()) { startAuto(); syncNow() }
}
