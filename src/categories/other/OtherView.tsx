import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { usePersistentState } from '../../lib/store'
import { OTHER_INTRO, CHRISTMAS_INTRO, PLANS, type Reading, type ReadingPlan } from './data'
import { VERSES } from './verses'
import './other.css'

type Done = Record<string, true>

const esvUrl = (ref: string) => `https://www.esv.org/${ref.trim().replace(/[–—]/g, '-').replace(/\s+/g, '+')}/`

/** The menu items inside the "Other" category. Add entries here to grow it. */
const ITEMS = [
  { id: 'christmas', icon: '🎄', title: 'Christmas Reading Plan', sub: 'Family readings for the table · 4 lengths' },
]

function ReadingCard({
  r, open, onToggleOpen, done, onToggleDone,
}: { r: Reading; open: boolean; onToggleOpen: () => void; done: boolean; onToggleDone: () => void }) {
  return (
    <div className={`rp-card${done ? ' done' : ''}${open ? ' open' : ''}`}>
      <div className="rp-head">
        <button
          className={`rp-check${done ? ' on' : ''}`}
          onClick={onToggleDone}
          aria-pressed={done}
          aria-label={done ? 'Mark not read' : 'Mark read'}
        >{done ? '✓' : ''}</button>
        <button className="rp-headmain" onClick={onToggleOpen} aria-expanded={open}>
          <span className="rp-headtxt">
            {r.label && <span className="rp-day">{r.label}</span>}
            <span className="rp-theme">{r.theme}</span>
            <span className="rp-refs">{r.refs.join(' · ')}</span>
          </span>
          <span className="rp-chev" aria-hidden>›</span>
        </button>
      </div>
      {open && (
        <div className="rp-body">
          {r.refs.map((ref) => (
            <div className="rp-passage" key={ref}>
              <p className="rp-ptext">{VERSES[ref] ?? ''}</p>
              <div className="rp-pref">
                <span>{ref} · WEB</span>
                <a className="rp-esv" href={esvUrl(ref)} target="_blank" rel="noopener noreferrer">Open in ESV ↗</a>
              </div>
            </div>
          ))}
          <p className="rp-reflect">{r.reflection}</p>
          <div className="rp-extra">
            <span className="rp-lab">Talk about it</span>
            <p>{r.question}</p>
          </div>
          <div className="rp-extra rp-pray">
            <span className="rp-lab">Prayer</span>
            <p>{r.prayer}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function Plan({ plan, done, setDone }: { plan: ReadingPlan; done: Done; setDone: (d: Done) => void }) {
  // Readings start collapsed; one button expands/collapses them all.
  const [open, setOpen] = useState<Record<number, boolean>>({})
  const total = plan.readings.length
  const readCount = plan.readings.filter((_, i) => done[`${plan.id}:${i}`]).length
  const pct = total ? Math.round((readCount / total) * 100) : 0
  const allOpen = plan.readings.every((_, i) => open[i])

  const toggleAll = () =>
    setOpen(allOpen ? {} : Object.fromEntries(plan.readings.map((_, i) => [i, true])))
  const toggleOne = (i: number) => setOpen((o) => ({ ...o, [i]: !o[i] }))

  const toggleDone = (id: string) => {
    const next = { ...done }
    if (next[id]) delete next[id]
    else next[id] = true
    setDone(next)
  }

  return (
    <>
      <div className="rp-progress">
        <div className="rp-bar"><i style={{ width: `${pct}%` }} /></div>
        <span className="rp-count">{readCount} of {total} read</span>
      </div>
      <p className="rp-blurb">{plan.blurb}</p>
      <div className="rp-controls">
        <button className="rp-expand" onClick={toggleAll}>{allOpen ? 'Collapse all' : 'Expand all'}</button>
      </div>
      {plan.readings.map((r, i) => (
        <ReadingCard
          key={i}
          r={r}
          open={!!open[i]}
          onToggleOpen={() => toggleOne(i)}
          done={!!done[`${plan.id}:${i}`]}
          onToggleDone={() => toggleDone(`${plan.id}:${i}`)}
        />
      ))}
      <p className="rp-web">Passages shown in the World English Bible (public domain). Tap a reference to open it in the ESV.</p>
    </>
  )
}

/** The Christmas Reading Plan screen (reached from the Other menu). */
function Christmas() {
  const [planId, setPlanId] = usePersistentState<string>('other.christmas.plan', 'december')
  const [done, setDone] = usePersistentState<Done>('other.christmas.done', {})
  const plan = PLANS.find((p) => p.id === planId) ?? PLANS[0]

  return (
    <>
      <Link className="rp-back" to="/other">‹ Other</Link>
      <div className="tlabel">Christmas Reading Plan</div>
      <p className="rp-intro">{CHRISTMAS_INTRO}</p>

      <div className="rp-plans" role="group" aria-label="Choose a plan length">
        {PLANS.map((p) => (
          <button
            key={p.id}
            className={`rp-plan${p.id === plan.id ? ' on' : ''}`}
            onClick={() => setPlanId(p.id)}
          >
            <span className="rp-plan-name">{p.name}</span>
            <span className="rp-plan-len">{p.length}</span>
          </button>
        ))}
      </div>

      {/* key by plan so switching length resets everything collapsed */}
      <Plan key={plan.id} plan={plan} done={done} setDone={setDone} />
    </>
  )
}

/** The Other menu — a list of items (add more alongside the Christmas plan). */
function Menu() {
  return (
    <>
      <div className="note">{OTHER_INTRO}</div>
      <div className="om-list">
        {ITEMS.map((it) => (
          <Link key={it.id} className="om-item" to={`/other?item=${it.id}`}>
            <span className="om-icon" aria-hidden>{it.icon}</span>
            <span className="om-txt">
              <span className="om-title">{it.title}</span>
              <span className="om-sub">{it.sub}</span>
            </span>
            <span className="om-chev" aria-hidden>›</span>
          </Link>
        ))}
      </div>
    </>
  )
}

export function OtherView() {
  const [params] = useSearchParams()
  return params.get('item') === 'christmas' ? <Christmas /> : <Menu />
}
