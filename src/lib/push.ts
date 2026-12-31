/* Daily reading reminders via Web Push.
 *
 * The service worker (src/sw.ts) shows the notifications; this module manages
 * the browser push subscription and registers it with the sync API, which runs
 * a scheduler (push-cron) that sends the reminder at the chosen local time.
 *
 * iOS note: push works ONLY for the app added to the Home Screen (installed
 * PWA), never a Safari tab. isPushSupported() reflects that. */
import { store } from './store'
import { syncCode } from './sync'

const BASE = 'https://sync-api-production-91baee46.up.railway.app'
// VAPID public key — safe to ship in the client (the private key stays server-side).
const VAPID_PUBLIC_KEY =
  'BKiiYrpGvROL9Ma_uE6a-2Ejz8LVEwoaWV9qvEXkgRSiaDybguwesIqp9ubLbWG9q8G_AH23qHIQlEqyBAldYU0'

export const DEFAULT_TIME = '20:00' // 8:00 PM

export interface ReminderState {
  on: boolean
  time: string // "HH:MM" 24h
}

export const reminderState = (): ReminderState => ({
  on: store.get<boolean>('reminder.on', false),
  time: store.get<string>('reminder.time', DEFAULT_TIME),
})

/** Push needs a service worker + PushManager + Notification. On iOS it also
 *  needs the app to be installed to the Home Screen (standalone display). */
export function isPushSupported(): boolean {
  try {
    if (!('serviceWorker' in navigator)) return false
    if (!('PushManager' in window)) return false
    if (!('Notification' in window)) return false
    return true
  } catch {
    return false
  }
}

/** iOS/iPadOS only exposes push to an installed (standalone) PWA. */
export function needsInstall(): boolean {
  try {
    const nav = navigator as Navigator & { standalone?: boolean }
    const standalone =
      nav.standalone === true ||
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    return iOS && !standalone
  } catch {
    return false
  }
}

export function notificationPermission(): NotificationPermission | 'unsupported' {
  try {
    return 'Notification' in window ? Notification.permission : 'unsupported'
  } catch {
    return 'unsupported'
  }
}

function tz(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Chicago'
  } catch {
    return 'America/Chicago'
  }
}

function urlB64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  const out = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

async function getRegistration(): Promise<ServiceWorkerRegistration> {
  if (!('serviceWorker' in navigator)) throw new Error('no-sw')
  // Wait for the vite-plugin-pwa worker, but don't hang forever (e.g. when the
  // single-file build has no worker at all).
  const ready = navigator.serviceWorker.ready
  const timeout = new Promise<never>((_, rej) =>
    setTimeout(() => rej(new Error('sw-timeout')), 6000),
  )
  return Promise.race([ready, timeout])
}

function subscriptionPayload(sub: PushSubscription) {
  const json = sub.toJSON()
  return {
    subscription: {
      endpoint: json.endpoint,
      keys: { p256dh: json.keys?.p256dh, auth: json.keys?.auth },
    },
  }
}

async function postJSON(path: string, body: unknown): Promise<Response> {
  return fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

/** Ask permission, subscribe, and register with the backend at the given time. */
export async function enableReminders(time: string): Promise<void> {
  if (!isPushSupported()) throw new Error('Push notifications are not supported on this device.')
  if (needsInstall())
    throw new Error('On iPhone/iPad, add Foundations to your Home Screen first, then open it from there.')

  const perm = await Notification.requestPermission()
  if (perm !== 'granted') throw new Error('Notifications were not allowed. You can enable them in your device settings.')

  const reg = await getRegistration()
  let sub = await reg.pushManager.getSubscription()
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlB64ToUint8Array(VAPID_PUBLIC_KEY),
    })
  }
  const payload = {
    ...subscriptionPayload(sub),
    time,
    tz: tz(),
    enabled: true,
    code: syncCode() || undefined,
  }
  const res = await postJSON('/v1/push/subscribe', payload)
  if (!res.ok) throw new Error('Could not save your reminder. Please try again.')

  store.set('reminder.on', true)
  store.set('reminder.time', time)
}

/** Change the reminder time (re-registers the existing subscription). */
export async function updateReminderTime(time: string): Promise<void> {
  store.set('reminder.time', time)
  if (!store.get<boolean>('reminder.on', false)) return
  const reg = await getRegistration()
  const sub = await reg.pushManager.getSubscription()
  if (!sub) return
  await postJSON('/v1/push/subscribe', {
    ...subscriptionPayload(sub),
    time,
    tz: tz(),
    enabled: true,
    code: syncCode() || undefined,
  })
}

/** Turn reminders off: unregister from the backend (keeps the browser sub). */
export async function disableReminders(): Promise<void> {
  store.set('reminder.on', false)
  try {
    const reg = await getRegistration()
    const sub = await reg.pushManager.getSubscription()
    if (sub) {
      const json = sub.toJSON()
      await postJSON('/v1/push/unsubscribe', { endpoint: json.endpoint })
    }
  } catch {
    /* best effort */
  }
}

/** Send a one-off test notification to this device right now. */
export async function sendTestNotification(): Promise<void> {
  if (!isPushSupported()) throw new Error('Push notifications are not supported on this device.')
  if (needsInstall())
    throw new Error('On iPhone/iPad, add Foundations to your Home Screen first, then open it from there.')

  const perm =
    Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission()
  if (perm !== 'granted') throw new Error('Notifications were not allowed.')

  const reg = await getRegistration()
  let sub = await reg.pushManager.getSubscription()
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlB64ToUint8Array(VAPID_PUBLIC_KEY),
    })
  }
  const res = await postJSON('/v1/push/test', subscriptionPayload(sub))
  if (!res.ok) {
    let msg = 'Could not send the test notification.'
    try {
      const j = await res.json()
      if (j?.error) msg = `Test failed: ${j.error}`
    } catch { /* ignore */ }
    throw new Error(msg)
  }
}
