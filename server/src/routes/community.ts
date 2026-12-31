import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth, sha256 } from '../middleware/auth.js';
import { HttpError, route } from '../middleware/errors.js';
import { addDays, today } from '../utils/dates.js';

export const communityRouter = Router();

async function datesByUser(ids: number[]) {
  const rows: { user_id: number; log_date: string }[] = await db('daily_logs').whereIn('user_id', ids).where('log_date', '>=', addDays(today(), -366)).select('user_id', 'log_date');
  const map = new Map<number, Set<string>>();
  for (const r of rows) map.set(r.user_id, (map.get(r.user_id) ?? new Set()).add(r.log_date));
  return map;
}
function streakOf(dates: Set<string>) {
  let day = dates.has(today()) ? today() : addDays(today(), -1);
  let n = 0;
  for (; dates.has(day); day = addDays(day, -1)) n++;
  return n;
}
function periodStart(period: string) {
  const now = today(), y = now.slice(0, 4), m = Number(now.slice(5, 7));
  const first = (month: number) => `${y}-${String(month).padStart(2, '0')}-01`;
  if (period === 'week') return addDays(now, -((new Date(now).getUTCDay() + 6) % 7));
  if (period === 'month') return first(m);
  if (period === 'quarter') return first(m - ((m - 1) % 3));
  return first(period === 'half' && m > 6 ? 7 : 1);
}

communityRouter.get('/champions', route(async (req, res) => {
  const period = z.enum(['week', 'month', 'quarter', 'half', 'year']).parse(req.query.period);
  const users = await db('users').where({ on_board: true }).select('id', 'username', 'start_date');
  const map = await datesByUser(users.map((u) => u.id));
  const now = today(), from = periodStart(period);
  const top = users.map((u) => {
    const dates = map.get(u.id) ?? new Set<string>();
    let logged = 0, total = 0;
    for (let d = from > u.start_date ? from : u.start_date; d <= now; d = addDays(d, 1)) {
      if (dates.has(d)) logged++;
      if (d !== now || dates.has(d)) total++; // today is not missed until midnight
    }
    return { name: u.username as string, streak: streakOf(dates), logged, total, percent: total ? Math.round((logged / total) * 100) : 0 };
  }).filter((p) => p.logged > 0)
    .sort((a, b) => b.percent - a.percent || b.streak - a.streak || b.logged - a.logged || a.name.localeCompare(b.name)).slice(0, 10);
  res.json({ top });
}));

communityRouter.get('/circles', requireAuth, route(async (_req, res) => {
  const circles = await db('circles').join('circle_members', 'circles.id', 'circle_id').where('user_id', res.locals.userId).select('circles.*');
  res.json({ circles: await Promise.all(circles.map(async (c) => {
    const members = await db('users').join('circle_members', 'users.id', 'user_id').where('circle_id', c.id).select('users.id', 'username');
    const map = await datesByUser(members.map((m) => m.id));
    return { id: c.id, name: c.name, code: c.invite_code, members: members.map((m) => {
      const dates = map.get(m.id) ?? new Set<string>();
      return { name: m.username, you: m.id === res.locals.userId, streak: streakOf(dates), savedToday: dates.has(today()) };
    }) };
  })) });
}));

async function ensureRoom(userId: number) {
  const mine = await db('circle_members').where({ user_id: userId });
  if (mine.length >= 10) throw new HttpError(422, 'You can be in 10 circles at most');
}
communityRouter.post('/circles', requireAuth, route(async (req, res) => {
  const { name } = z.object({ name: z.string().trim().min(2, 'Name your circle').max(40) }).parse(req.body);
  await ensureRoom(res.locals.userId);
  await db.transaction(async (trx) => {
    const [id] = await trx('circles').insert({ name, invite_code: randomBytes(9).toString('base64url') });
    await trx('circle_members').insert({ circle_id: id, user_id: res.locals.userId });
  });
  res.status(201).json({ ok: true });
}));
communityRouter.post('/circles/join', requireAuth, route(async (req, res) => {
  const { code } = z.object({ code: z.string().max(16) }).parse(req.body);
  const circle = await db('circles').where({ invite_code: code }).first();
  if (!circle) throw new HttpError(404, 'This invite link is not valid');
  await ensureRoom(res.locals.userId);
  const members = await db('circle_members').where({ circle_id: circle.id });
  if (members.length >= 30) throw new HttpError(422, 'This circle is full');
  await db('circle_members').insert({ circle_id: circle.id, user_id: res.locals.userId }).onConflict(['circle_id', 'user_id']).ignore();
  res.json({ ok: true });
}));
communityRouter.delete('/circles/:id/me', requireAuth, route(async (req, res) => {
  await db('circle_members').where({ circle_id: Number(req.params.id) || 0, user_id: res.locals.userId }).del();
  res.json({ ok: true });
}));

// Only real browser push services, so the server cannot be made to call arbitrary URLs.
const endpoint = z.string().url().max(1000).refine((u) => {
  const { protocol, hostname } = new URL(u);
  return protocol === 'https:' && /(^fcm\.googleapis\.com|\.push\.services\.mozilla\.com|\.notify\.windows\.com|^web\.push\.apple\.com)$/.test(hostname);
}, 'Unsupported push service');

communityRouter.get('/reminders', requireAuth, route(async (_req, res) => {
  const u = await db('users').where({ id: res.locals.userId }).first();
  res.json({ enabled: Boolean(u.reminders_on), time: u.reminder_time, publicKey: process.env.VAPID_PUBLIC_KEY ?? '' });
}));
communityRouter.put('/reminders', requireAuth, route(async (req, res) => {
  const { enabled, time, subscription } = z.object({
    enabled: z.boolean(),
    time: z.string().regex(/^(0[5-9]|1\d):[0-5]\d$/, 'Pick a time between 5 AM and 8 PM'),
    subscription: z.object({ endpoint, keys: z.object({ p256dh: z.string().max(255), auth: z.string().max(255) }) }).optional(),
  }).parse(req.body);
  await db('users').where({ id: res.locals.userId }).update({ reminders_on: enabled, reminder_time: time });
  if (subscription) {
    const row = { endpoint_hash: sha256(subscription.endpoint), user_id: res.locals.userId, endpoint: subscription.endpoint, ...subscription.keys };
    await db('push_subscriptions').insert(row).onConflict('endpoint_hash').merge();
  }
  res.json({ message: enabled ? 'Reminders are on.' : 'Reminders are off.' });
}));
