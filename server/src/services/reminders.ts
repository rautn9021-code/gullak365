import cron from 'node-cron';
import webpush from 'web-push';
import { db } from '../db.js';
import { addDays, today } from '../utils/dates.js';

const SLOTS = [
  { column: 'sent_morning', at: null, onlyUnlogged: false, body: 'Good morning! Put something in your gullak today. 🪙' },
  { column: 'sent_evening', at: '20:00', onlyUnlogged: true, body: 'You have not logged today. A minute is enough.' },
  { column: 'sent_final', at: '22:30', onlyUnlogged: true, body: 'Streak saver: log before midnight! 🔥' },
];
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

async function tick() {
  const date = today();
  const now = minutes(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date()));
  const users = await db('users').where({ reminders_on: true }).where('start_date', '<=', date).where('start_date', '>=', addDays(date, -364));
  for (const user of users) {
    for (const slot of SLOTS) {
      const late = now - minutes(slot.at ?? user.reminder_time);
      // A 30 minute window covers restarts without sending stale alerts.
      if (late < 0 || late > 30 || user[slot.column] === date) continue;
      if (slot.onlyUnlogged && (await db('daily_logs').where({ user_id: user.id, log_date: date }).first())) continue;
      // Claim first, so overlapping runs cannot send twice.
      const claimed = await db('users').where({ id: user.id }).where((q) => q.whereNull(slot.column).orWhereNot(slot.column, date)).update({ [slot.column]: date });
      if (!claimed) continue;
      for (const s of await db('push_subscriptions').where({ user_id: user.id })) {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ body: slot.body }), { TTL: 3600, timeout: 10_000 })
          .catch(async (e: { statusCode?: number }) => {
            if (e.statusCode === 404 || e.statusCode === 410) await db('push_subscriptions').where({ endpoint_hash: s.endpoint_hash }).del();
            else console.error('Push failed', e.statusCode);
          });
      }
    }
  }
}

export function startReminders() {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT = 'mailto:admin@example.com' } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return console.log('Reminders off: VAPID keys not set');
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  cron.schedule('* * * * *', () => void tick().catch(console.error));
}
