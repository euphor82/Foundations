/// <reference lib="webworker" />
/* Custom service worker (injectManifest strategy).
 *
 * Keeps vite-plugin-pwa's offline precaching, and adds Web Push handling so the
 * installed app can show daily Bible-reading reminders even when it is closed.
 * On iPhone/iPad, push works only for the app added to the Home Screen. */
import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching'

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>
}

// Precache everything vite-plugin-pwa injects, and keep caches tidy on update.
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// Activate the new worker immediately so reminders start working on first run.
self.addEventListener('install', () => {
  self.skipWaiting()
})
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

interface PushPayload {
  title?: string
  body?: string
  url?: string
}

self.addEventListener('push', (event: PushEvent) => {
  let data: PushPayload = {}
  try {
    if (event.data) data = event.data.json() as PushPayload
  } catch {
    if (event.data) data = { body: event.data.text() }
  }
  const title = data.title || 'Foundations'
  const options: NotificationOptions = {
    body: data.body || 'Time for your daily Bible reading.',
    icon: 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    data: { url: data.url || '/Foundations/' },
    tag: 'foundations-reminder',
    renotify: true,
  } as NotificationOptions
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close()
  const target = (event.notification.data && event.notification.data.url) || '/Foundations/'
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const client of all) {
        // Focus an already-open app window if we have one.
        if ('focus' in client) {
          await client.focus()
          try {
            if ('navigate' in client && target) await (client as WindowClient).navigate(target)
          } catch { /* cross-origin navigate can throw; ignore */ }
          return
        }
      }
      if (self.clients.openWindow) await self.clients.openWindow(target)
    })(),
  )
})
