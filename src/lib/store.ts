/* Tiny localStorage wrapper (prefix `fdn.`) + small React hooks built on it.
 * `set` broadcasts an `fdn:store` event so other parts of the app (and the
 * cross-device sync) can react to changes without a reload. */
import { useCallback, useEffect, useRef, useState } from 'react'

const PREFIX = 'fdn.'

export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw == null ? fallback : (JSON.parse(raw) as T)
    } catch {
      return fallback
    }
  },
  set(key: string, value: unknown): void {
    try {
      const s = JSON.stringify(value)
      if (localStorage.getItem(PREFIX + key) === s) return // no change → no churn
      localStorage.setItem(PREFIX + key, s)
      try { window.dispatchEvent(new CustomEvent('fdn:store', { detail: { key } })) } catch { /* ignore */ }
    } catch {
      /* ignore quota / privacy-mode errors */
    }
  },
}

/** A persisted piece of state, kept in sync with localStorage — and refreshed
 *  when the value is changed elsewhere (another tab, or a device sync). */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => store.get(key, initial))
  const ref = useRef(value)
  ref.current = value

  useEffect(() => {
    store.set(key, value)
  }, [key, value])

  useEffect(() => {
    const refresh = () => {
      const next = store.get(key, ref.current)
      if (JSON.stringify(next) !== JSON.stringify(ref.current)) setValue(next)
    }
    window.addEventListener('fdn:store', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('fdn:store', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [key])

  return [value, setValue] as const
}

/** A persisted set of string ids (e.g. books marked read). */
export function usePersistentSet(key: string) {
  const [ids, setIds] = usePersistentState<string[]>(key, [])
  const set = new Set(ids)
  const has = useCallback((id: string) => set.has(id), [ids]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = useCallback(
    (id: string) =>
      setIds((prev) => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return [...next]
      }),
    [setIds],
  )
  return { has, toggle, count: ids.length, ids }
}
