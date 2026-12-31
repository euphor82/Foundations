import { useMemo, useState } from 'react'
import { usePersistentState } from '../../lib/store'
import { MONTHS, TOTAL_READINGS, PLAN_NOTE } from './data'
import './year.css'

type Done = Record<string, string | true>

const esvUrl = (ref: string) => `https://www.esv.org/${ref.trim().replace(/[–—]/g, '-').replace(/\s+/g, '+')}/`

/** Local date key, e.g. "2027-01-05". */
const dkey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Current / longest reading streaks and total days read, from the set of
 *  distinct local dates on which at least one reading was checked off. */
function streakStats(dates: Set<string>) {
  if (dates.size === 0) return { current: 0, longest: 0, total: 0 }
  const sorted = [...dates].sort()
  let longest = 1
  let run = 1
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1] + 'T00:00:00')
    const cur = new Date(sorted[i] + 'T00:00:00')
    const diff = Math.round((cur.getTime() - prev.getTime()) / 86400000)
    if (diff === 1) { run++; longest = Math.max(longest, run) } else { run = 1 }
  }
  const has = (d: Date) => dates.has(dkey(d))
  const today = new Date(); today.setHours(0, 0, 0, 0)
  let anchor: Date | null = null
  if (has(today)) anchor = new Date(today)
  else { const y = new Date(today); y.setDate(y.getDate() - 1); if (has(y)) anchor = y }
  let current = 0
  if (anchor) { const d = new Date(anchor); while (has(d)) { current++; d.setDate(d.getDate() - 1) } }
  return { current, longest, total: dates.size }
}

export function YearView() {
  const [done, setDone] = usePersistentState<Done>('scripture.year.done', {})

  const readCount = useMemo(
    () => MONTHS.reduce((s, m) => s + m.readings.filter((r) => done[r.n]).length, 0),
    [done],
  )
  const pct = Math.round((readCount / TOTAL_READINGS) * 100)

  const stats = useMemo(() => {
    const dates = new Set<string>()
    for (const v of Object.values(done)) if (typeof v === 'string') dates.add(v)
    return streakStats(dates)
  }, [done])

  // Open the month holding the first unread reading, so you land where you are.
  const firstOpen = useMemo(() => {
    for (const m of MONTHS) if (m.readings.some((r) => !done[r.n])) return m.name
    return MONTHS[0].name
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [open, setOpen] = useState<Record<string, boolean>>({ [firstOpen]: true })
  const allOpen = MONTHS.every((m) => open[m.name])
  const toggleAll = () => setOpen(allOpen ? {} : Object.fromEntries(MONTHS.map((m) => [m.name, true])))
  const toggleMonth = (name: string) => setOpen((o) => ({ ...o, [name]: !o[name] }))

  const toggleRead = (n: number) =>
    setDone((d) => {
      const next = { ...d }
      if (next[n]) delete next[n]
      else next[n] = dkey(new Date())
      return next
    })

  const reset = () => {
    if (!window.confirm('Clear all your check-offs for this reading plan? This can’t be undone.')) return
    setDone({})
    try { window.dispatchEvent(new Event('fdn:sync-replace')) } catch { /* ignore */ }
  }

  return (
    <>
      <div className="note">{PLAN_NOTE}</div>

      <div className="yr-stats">
        <div className="yr-stat"><span className="n">{stats.current}</span><span className="l">Day streak</span></div>
        <div className="yr-stat"><span className="n">{stats.longest}</span><span className="l">Longest</span></div>
        <div className="yr-stat"><span className="n">{stats.total}</span><span className="l">Days read</span></div>
      </div>

      <div className="yr-top">
        <div className="yr-progress">
          <div className="yr-bar"><i style={{ width: `${pct}%` }} /></div>
          <span className="yr-count">{readCount} of {TOTAL_READINGS} read</span>
        </div>
      </div>
      <div className="yr-controls">
        <button className="yr-expand" onClick={toggleAll}>{allOpen ? 'Collapse all' : 'Expand all'}</button>
        <button className="yr-reset" onClick={reset}>Reset</button>
      </div>

      {MONTHS.map((m) => {
        const mDone = m.readings.filter((r) => done[r.n]).length
        const isOpen = !!open[m.name]
        return (
          <section key={m.name} className={`yr-month${isOpen ? ' open' : ''}`}>
            <button className="yr-mhead" onClick={() => toggleMonth(m.name)} aria-expanded={isOpen}>
              <span className="yr-mname">{m.name}</span>
              <span className="yr-mcount">{mDone}/{m.readings.length}</span>
              <span className="yr-chev" aria-hidden>›</span>
            </button>
            {isOpen && (
              <div className="yr-mbody">
                {m.readings.map((r) => {
                  const isRead = !!done[r.n]
                  return (
                    <div key={r.n} className={`yr-row${isRead ? ' done' : ''}`}>
                      <button
                        className={`yr-check${isRead ? ' on' : ''}`}
                        onClick={() => toggleRead(r.n)}
                        aria-pressed={isRead}
                        aria-label={isRead ? `Mark reading ${r.n} not read` : `Mark reading ${r.n} read`}
                      >{isRead ? '✓' : ''}</button>
                      <span className="yr-num">{r.n}</span>
                      <span className="yr-refs">
                        {r.refs.map((ref, i) => (
                          <a key={i} className="yr-ref" href={esvUrl(ref)} target="_blank" rel="noopener noreferrer">{ref}</a>
                        ))}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}

      <p className="yr-foot">Tap a passage to open it in the ESV. Your check-offs are saved on this device and included in Settings → Backup.</p>
    </>
  )
}
