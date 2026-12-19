import { useState } from 'react'
import { usePersistentState } from '../../lib/store'
import { OTHER_INTRO, CHRISTMAS_INTRO, PLANS, type Reading, type ReadingPlan } from './data'
import { VERSES } from './verses'
import './other.css'

type Done = Record<string, true>

/** Today as a "Dec N" label, only during December (so the right day auto-opens). */
function todayLabel(): string | null {
  const d = new Date()
  return d.getMonth() === 11 ? `Dec ${d.getDate()}` : null
}

function ReadingCard({
  r, done, toggle, defaultOpen,
}: { r: Reading; done: boolean; toggle: () => void; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={`rp-card${done ? ' done' : ''}${open ? ' open' : ''}`}>
      <div className="rp-head">
        <button
          className={`rp-check${done ? ' on' : ''}`}
          onClick={toggle}
          aria-pressed={done}
          aria-label={done ? 'Mark not read' : 'Mark read'}
        >{done ? '✓' : ''}</button>
        <button className="rp-headmain" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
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
              <span className="rp-pref">{ref} · WEB</span>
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
  const today = todayLabel()
  const few = plan.readings.length <= 5
  const total = plan.readings.length
  const readCount = plan.readings.filter((_, i) => done[`${plan.id}:${i}`]).length
  const pct = total ? Math.round((readCount / total) * 100) : 0

  const toggle = (id: string) => {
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
      {plan.readings.map((r, i) => {
        const id = `${plan.id}:${i}`
        return (
          <ReadingCard
            key={id}
            r={r}
            done={!!done[id]}
            toggle={() => toggle(id)}
            defaultOpen={few || (!!r.label && r.label === today)}
          />
        )
      })}
      <p className="rp-web">Passages shown in the World English Bible (public domain).</p>
    </>
  )
}

export function OtherView() {
  const [planId, setPlanId] = usePersistentState<string>('other.christmas.plan', 'december')
  const [done, setDone] = usePersistentState<Done>('other.christmas.done', {})
  const plan = PLANS.find((p) => p.id === planId) ?? PLANS[0]

  return (
    <>
      <div className="note">{OTHER_INTRO}</div>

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

      <Plan plan={plan} done={done} setDone={setDone} />
    </>
  )
}
