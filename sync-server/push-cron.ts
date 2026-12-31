// Deployed as the Railway Function "push-cron" in project foundations-sync,
// on a cron schedule of */15 * * * * (every 15 minutes). Kept here for the
// record — it is NOT built from this repo.
//
// Each run: for every enabled subscription, compute the local time + date in
// the sub's timezone; if we're within a 20-minute window after the user's
// reminder time and we haven't already sent today, send the daily reminder and
// record the date (so it fires once per day). Expired subscriptions (404/410)
// are deleted.
//
// Env: DATABASE_URL, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT.
import { SQL } from "bun";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const webpush: any = require("web-push");

const sql = new SQL(Bun.env.DATABASE_URL as string);

const VAPID_PUBLIC = Bun.env.VAPID_PUBLIC_KEY || "";
const VAPID_PRIVATE = Bun.env.VAPID_PRIVATE_KEY || "";
const VAPID_SUBJECT = Bun.env.VAPID_SUBJECT || "mailto:euphor82@gmail.com";
if (!VAPID_PUBLIC || !VAPID_PRIVATE) {
  console.error("Missing VAPID keys; nothing to do.");
  process.exit(0);
}
webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);

const WINDOW_MIN = 20;

function localParts(tz: string, now: Date) {
  let date = "", hh = "0", mm = "0";
  try {
    date = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
    }).format(now);
    const t = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false,
    }).format(now);
    [hh, mm] = t.split(":");
  } catch {
    date = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
    }).format(now);
    const t = new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Chicago", hour: "2-digit", minute: "2-digit", hour12: false,
    }).format(now);
    [hh, mm] = t.split(":");
  }
  return { date, minutes: Number(hh) * 60 + Number(mm) };
}

const now = new Date();
const rows = await sql`SELECT endpoint, p256dh, auth, reminder_time, tz, last_sent
  FROM push_subs WHERE enabled = true`;

let sent = 0, skipped = 0, gone = 0, errors = 0;

for (const r of rows) {
  const { date, minutes } = localParts(r.tz || "America/Chicago", now);
  const [rh, rm] = String(r.reminder_time || "20:00").split(":").map(Number);
  const remMin = (rh || 0) * 60 + (rm || 0);
  const due = minutes >= remMin && minutes < remMin + WINDOW_MIN;
  if (!due) { skipped++; continue; }
  if (r.last_sent === date) { skipped++; continue; }
  try {
    await webpush.sendNotification(
      { endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } },
      JSON.stringify({
        title: "Time to read \u{1F4D6}",
        body: "Your daily Bible reading is waiting. Tap to open Foundations.",
        url: "/Foundations/#/year",
      })
    );
    await sql`UPDATE push_subs SET last_sent = ${date}, updated_at = now() WHERE endpoint = ${r.endpoint}`;
    sent++;
  } catch (e: any) {
    const status = e?.statusCode;
    if (status === 404 || status === 410) {
      await sql`DELETE FROM push_subs WHERE endpoint = ${r.endpoint}`;
      gone++;
    } else {
      console.error("push error", status, String(e?.body || e?.message || e));
      errors++;
    }
  }
}

console.log(`push-cron: subs=${rows.length} sent=${sent} skipped=${skipped} expired=${gone} errors=${errors}`);
process.exit(0);
