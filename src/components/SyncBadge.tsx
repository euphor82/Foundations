import { useEffect, useState } from 'react'
import { syncStatus, syncNow, type SyncStatus } from '../lib/sync'

/** A small live sync indicator shown in the header when sync is on.
 *  Tap it to sync now. Hidden entirely when sync is off. */
export function SyncBadge() {
  const [st, setSt] = useState<SyncStatus>(() => syncStatus())
  useEffect(() => {
    const h = (e: Event) => setSt((e as CustomEvent).detail as SyncStatus)
    window.addEventListener('fdn:sync-status', h)
    return () => window.removeEventListener('fdn:sync-status', h)
  }, [])

  if (!st.on) return null
  const state = st.busy ? 'busy' : st.error ? 'err' : 'ok'
  const label = state === 'busy' ? 'Syncing…' : state === 'err' ? 'Sync' : 'Synced'
  const title = state === 'busy' ? 'Syncing your progress…'
    : state === 'err' ? 'Last sync failed — tap to retry'
    : st.lastAt ? `Synced ${new Date(st.lastAt).toLocaleString()}` : 'Synced'

  return (
    <button className={`syncbadge ${state}`} onClick={() => syncNow()} title={title} aria-label={`Sync: ${label}`}>
      <span className="syncdot" aria-hidden />
      <span className="synctxt">{label}{state === 'ok' ? ' ✓' : ''}</span>
    </button>
  )
}
