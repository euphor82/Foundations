import { useEffect, useState } from 'react'
import { useSettings, type ThemeMode, type TextSize } from '../lib/settings'
import { store } from '../lib/store'
import { syncStatus, enableSync, disableSync, syncNow, newCode, replaceRemote, type SyncStatus } from '../lib/sync'
import {
  reminderState, enableReminders, disableReminders, updateReminderTime, sendTestNotification,
  isPushSupported, needsInstall, DEFAULT_TIME,
} from '../lib/push'
import { TOTAL_BOOKS } from '../categories/books/data'
import './settings.css'

const APP_VERSION = '1.2'

/* ---- daily reading reminder (web push) ---- */
function prettyTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`
}

function RemindersCard() {
  const [on, setOn] = useState<boolean>(() => reminderState().on)
  const [time, setTime] = useState<string>(() => reminderState().time || DEFAULT_TIME)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const supported = isPushSupported()
  const mustInstall = needsInstall()

  const flash = (m: string) => { setMsg(m); setErr(''); window.setTimeout(() => setMsg(''), 3500) }
  const fail = (m: string) => { setErr(m); setMsg('') }

  const turnOn = async () => {
    setBusy(true); setErr(''); setMsg('')
    try { await enableReminders(time); setOn(true); flash(`Daily reminder set for ${prettyTime(time)}.`) }
    catch (e) { fail(e instanceof Error ? e.message : 'Could not turn on reminders.') }
    finally { setBusy(false) }
  }
  const turnOff = async () => {
    setBusy(true); setErr(''); setMsg('')
    try { await disableReminders(); setOn(false); flash('Daily reminder turned off.') }
    catch { fail('Could not turn off reminders.') }
    finally { setBusy(false) }
  }
  const onTimeChange = async (v: string) => {
    setTime(v)
    if (on) {
      try { await updateReminderTime(v); flash(`Reminder moved to ${prettyTime(v)}.`) }
      catch { fail('Could not update the time.') }
    }
  }
  const test = async () => {
    setBusy(true); setErr(''); setMsg('')
    try { await sendTestNotification(); flash('Test sent — it should arrive on this device in a moment.') }
    catch (e) { fail(e instanceof Error ? e.message : 'Could not send a test.') }
    finally { setBusy(false) }
  }

  return (
    <div className="set-group">
      <div className="set-title">Daily reading reminder</div>
      <div className="set-card">
        {!supported ? (
          <div className="set-sub">
            Reminders aren’t supported in this browser. Open Foundations as the installed app
            (added to your Home Screen) to use notifications.
          </div>
        ) : mustInstall ? (
          <div className="set-sub">
            On iPhone and iPad, notifications work only when Foundations is added to your Home
            Screen. In Safari, tap the <b>Share</b> button → <b>Add to Home Screen</b>, then open it
            from there and come back to turn reminders on.
          </div>
        ) : (
          <>
            <div className="set-sub">
              A gentle nudge each day to open your reading plan. You choose the time; it arrives
              even when the app is closed.
            </div>
            <div className="set-row" style={{ marginTop: 4 }}>
              <div>
                <div className="set-label">Remind me at</div>
                <div className="set-sub" style={{ margin: 0 }}>{prettyTime(time)} every day</div>
              </div>
              <input
                className="set-time"
                type="time"
                value={time}
                onChange={(e) => onTimeChange(e.target.value)}
                aria-label="Reminder time"
              />
            </div>
            <div className="set-actions" style={{ marginTop: 14 }}>
              {on ? (
                <>
                  <button className="set-btn" onClick={test} disabled={busy}>Send test notification</button>
                  <button className="set-btn danger" onClick={turnOff} disabled={busy}>Turn off</button>
                </>
              ) : (
                <button className="set-btn primary" onClick={turnOn} disabled={busy}>
                  {busy ? 'Setting up…' : 'Turn on daily reminder'}
                </button>
              )}
            </div>
            {on ? <div className="set-sub" style={{ marginTop: 10, marginBottom: 0 }}>Reminders are on.</div> : null}
          </>
        )}
        {msg ? <div className="set-sub" style={{ color: 'var(--accent, inherit)', marginBottom: 0 }}>{msg}</div> : null}
        {err ? <div className="set-sub" style={{ color: 'var(--danger)', marginBottom: 0 }}>{err}</div> : null}
      </div>
    </div>
  )
}

/* ---- cross-device sync ---- */
function SyncCard() {
  const [st, setSt] = useState<SyncStatus>(() => syncStatus())
  const [codeInput, setCodeInput] = useState('')
  const [copied, setCopied] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    const h = (e: Event) => setSt((e as CustomEvent).detail as SyncStatus)
    window.addEventListener('fdn:sync-status', h)
    return () => window.removeEventListener('fdn:sync-status', h)
  }, [])

  const turnOn = async () => { setErr(''); try { await enableSync(newCode()) } catch { setErr('Could not start sync.') } }
  const connect = async () => {
    setErr('')
    try { await enableSync(codeInput); setCodeInput('') }
    catch { setErr('That code doesn’t look right. It looks like FND-XXXX-XXXX-XXXX.') }
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(st.code); setCopied(true); window.setTimeout(() => setCopied(false), 1500) } catch { /* ignore */ }
  }
  const lastLabel = st.lastAt ? `Last synced ${new Date(st.lastAt).toLocaleString()}` : 'Not synced yet'

  return (
    <div className="set-group">
      <div className="set-title">Sync across devices</div>
      <div className="set-card">
        {st.on ? (
          <>
            <div className="set-label">Sync is on</div>
            <div className="set-sub">Enter this code on your other device (Settings → Sync across devices → “I have a code”) to read your progress there too.</div>
            <div className="sync-code-row">
              <span className="sync-code">{st.code}</span>
              <button className="set-btn" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
            </div>
            <div className="set-row" style={{ marginTop: 12 }}>
              <div className="set-sub" style={{ margin: 0 }}>{st.busy ? 'Syncing…' : lastLabel}</div>
              <button className="set-btn" onClick={() => syncNow()} disabled={st.busy}>Sync now</button>
            </div>
            {st.error ? <div className="set-sub" style={{ color: 'var(--danger)' }}>Last sync failed — it’ll retry automatically.</div> : null}
            <hr className="set-hr" />
            <button className="set-btn danger" onClick={disableSync}>Turn off sync on this device</button>
          </>
        ) : (
          <>
            <div className="set-sub">Keep your reading progress, check-offs, and settings in step across your phone and iPad — with a simple code, no account needed.</div>
            <div className="set-actions">
              <button className="set-btn primary" onClick={turnOn}>Turn on sync</button>
            </div>
            <hr className="set-hr" />
            <div className="set-label">I have a code</div>
            <div className="set-sub">Already turned on sync on another device? Enter its code here.</div>
            <div className="sync-connect">
              <input
                className="sync-input"
                placeholder="FND-XXXX-XXXX-XXXX"
                value={codeInput}
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                onChange={(e) => setCodeInput(e.target.value)}
              />
              <button className="set-btn" onClick={connect} disabled={!codeInput.trim()}>Connect</button>
            </div>
          </>
        )}
        {err ? <div className="set-sub" style={{ color: 'var(--danger)' }}>{err}</div> : null}
      </div>
    </div>
  )
}

/* ---- backup helpers (all fdn.* localStorage keys) ---- */
function collectBackup(): string {
  const keys: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith('fdn.')) keys[k] = localStorage.getItem(k) ?? ''
  }
  return JSON.stringify({ app: 'Foundations', version: 1, keys }, null, 2)
}
function restoreBackup(text: string): number {
  const parsed = JSON.parse(text)
  const keys: Record<string, string> = parsed.keys ?? parsed
  let n = 0
  for (const [k, v] of Object.entries(keys)) {
    if (k.startsWith('fdn.') && typeof v === 'string') {
      localStorage.setItem(k, v)
      n++
    }
  }
  return n
}

export function SettingsView() {
  const { theme, setTheme, textSize, setTextSize } = useSettings()
  const [msg, setMsg] = useState('')
  const [restoreText, setRestoreText] = useState('')
  const booksRead = store.get<string[]>('books.read', []).length

  const flash = (m: string) => { setMsg(m); window.setTimeout(() => setMsg(''), 3500) }

  const exportBackup = () => {
    const text = collectBackup()
    try {
      const blob = new Blob([text], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'foundations-backup.json'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      flash('Backup downloaded.')
    } catch {
      flash('Download blocked here — use Copy below.')
    }
    setRestoreText(text) // also surface it for copy/paste as a fallback
  }

  const copyBackup = async () => {
    const text = collectBackup()
    try {
      await navigator.clipboard.writeText(text)
      flash('Backup copied to clipboard.')
    } catch {
      setRestoreText(text)
      flash('Copy blocked — select the text below to copy it.')
    }
  }

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const n = restoreBackup(String(reader.result))
        flash(`Restored ${n} settings. Reloading…`)
        window.setTimeout(() => location.reload(), 900)
      } catch {
        flash('That file could not be read as a backup.')
      }
    }
    reader.readAsText(file)
  }

  const restoreFromText = () => {
    if (!restoreText.trim()) return
    try {
      const n = restoreBackup(restoreText)
      flash(`Restored ${n} settings. Reloading…`)
      window.setTimeout(() => location.reload(), 900)
    } catch {
      flash('That text is not a valid backup.')
    }
  }

  const resetProgress = () => {
    if (!window.confirm('Reset your reading progress? This clears which books you’ve marked as read on this device.')) return
    store.set('books.read', [])
    replaceRemote()
    flash('Reading progress reset. Reloading…')
    window.setTimeout(() => location.reload(), 700)
  }

  const THEMES: [ThemeMode, string][] = [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]
  const SIZES: [TextSize, string][] = [['s', 'Small'], ['m', 'Default'], ['l', 'Large'], ['xl', 'Larger']]

  return (
    <>
      {msg ? <div className="set-flash">{msg}</div> : null}

      <div className="set-group">
        <div className="set-title">Appearance</div>
        <div className="set-card">
          <div className="set-label">Theme</div>
          <div className="set-sub">System follows your device’s light/dark setting.</div>
          <div className="seg" role="group" aria-label="Theme">
            {THEMES.map(([m, label]) => (
              <button key={m} className={theme === m ? 'on' : ''} onClick={() => setTheme(m)}>{label}</button>
            ))}
          </div>

          <div className="set-label" style={{ marginTop: 16 }}>Text size</div>
          <div className="set-sub">Make everything easier to read.</div>
          <div className="seg" role="group" aria-label="Text size">
            {SIZES.map(([s, label]) => (
              <button key={s} className={textSize === s ? 'on' : ''} onClick={() => setTextSize(s)}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <SyncCard />

      <RemindersCard />

      <div className="set-group">
        <div className="set-title">Your data</div>
        <div className="set-card">
          <div className="set-row">
            <div>
              <div className="set-label">Reading progress</div>
              <div className="set-sub">{booksRead} of {TOTAL_BOOKS} books marked read.</div>
            </div>
            <button className="set-btn danger" onClick={resetProgress}>Reset</button>
          </div>

          <hr className="set-hr" />

          <div className="set-label">Backup &amp; restore</div>
          <div className="set-sub">A one-time copy of your progress and settings. (For automatic syncing, use “Sync across devices” above.)</div>
          <div className="set-actions">
            <button className="set-btn" onClick={exportBackup}>Export backup</button>
            <button className="set-btn" onClick={copyBackup}>Copy</button>
            <label className="set-btn as-label">
              Restore from file
              <input type="file" accept="application/json,.json" onChange={onFile} hidden />
            </label>
          </div>
          <textarea
            className="set-textarea"
            placeholder="…or paste a backup here and tap Restore"
            value={restoreText}
            onChange={(e) => setRestoreText(e.target.value)}
          />
          <div className="set-actions">
            <button className="set-btn" onClick={restoreFromText} disabled={!restoreText.trim()}>Restore from text</button>
          </div>
        </div>
      </div>

      <div className="set-group">
        <div className="set-title">About</div>
        <div className="set-card">
          <p className="set-about"><b>Foundations</b> — a companion for exploring the Christian faith: the books of the Bible, its people and stories, church history and calendar, world religions, denominations, apologetics, a catechism, and a glossary.</p>
          <p className="set-about">Scripture quotations are from the ESV. This is a study companion — always read the full wording in your own Bible.</p>
          <p className="set-about">The New City Catechism © 2017 The Gospel Coalition &amp; Redeemer Presbyterian Church (CC BY 4.0).</p>
          <p className="set-about muted">Version {APP_VERSION}</p>
        </div>
      </div>
    </>
  )
}
