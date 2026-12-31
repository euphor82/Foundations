import { useMemo, useState } from 'react'
import { usePersistentState } from '../../lib/store'
import { MONTHS, TOTAL_READINGS, PLAN_NOTE } from './data'
import './year.css'

type Done = Record<string, true>

const esvUrl = (ref: string) => `https://www.esv.org/${ref.trim().replace(/[–—]/g, '-').replace(/\s+/g, '+')}/`

export function YearView() {
  const [done, setDone] = usePersistentState<Done>('scripture.year.done', {})

  const readCount = useMemo(
    () => MONTHS.reduce((s, m) => s + m.readings.filter((r) => done[r.n]).length, 0),
    [done],
  )
  const pct = Math.round((readCount / TOTAL_READINGS) * 100)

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
      else next[n] = true
      return next
    })

  return (
    <>
      <div className="note">{PLAN_NOTE}</div>

      <div className="yr-top">
        <div className="yr-progress">
          <div className="yr-bar"><i style={{ width: `${pct}%` }} /></div>
          <span className="yr-count">{readCount} of {TOTAL_READINGS} read</span>
        </div>
        <button className="yr-expand" onClick={toggleAll}>{allOpen ? 'Collapse all' : 'Expand all'}</button>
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
