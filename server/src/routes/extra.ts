import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth, sha256 } from '../middleware/auth.js';
import { HttpError, route } from '../middleware/errors.js';
import { sendReset } from '../services/mail.js';
import { addDays, today } from '../utils/dates.js';

export const extraRouter = Router();
const limiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, message: { error: 'Too many attempts. Try again later.' } });

extraRouter.post('/password/forgot', limiter, route(async (req, res) => {
  const { username } = z.object({ username: z.string().trim().min(1, 'Enter your username or email').max(190) }).parse(req.body);
  const users = await db('users').where({ username }).orWhere({ email: username }).limit(3);
  for (const user of users.filter((u) => u.email)) {
    const token = randomBytes(32).toString('hex');
    await db('password_resets').where({ user_id: user.id }).del();
    await db('password_resets').insert({ token_hash: sha256(token), user_id: user.id, expires_at: Date.now() + 30 * 60_000 });
    // APP_URL comes from config, never from request headers.
    sendReset(user.email, `${process.env.APP_URL ?? 'http://localhost:5173'}/#reset/${token}`).catch(console.error);
  }
  res.json({ message: 'If that account has an email, a reset link is on its way.' });
}));

extraRouter.post('/password/reset', limiter, route(async (req, res) => {
  const { token, password } = z.object({ token: z.string(), password: z.string().min(8, 'Password needs at least 8 characters').max(72) }).parse(req.body);
  const hash = await bcrypt.hash(password, 12);
  await db.transaction(async (trx) => {
    const row = await trx('password_resets').where({ token_hash: sha256(token) }).forUpdate().first();
    if (!row || Number(row.expires_at) < Date.now()) throw new HttpError(400, 'This link has expired. Request a new one.');
    await trx('users').where({ id: row.user_id }).update({ password_hash: hash });
    await trx('password_resets').where({ user_id: row.user_id }).del();
    await trx('sessions').where({ user_id: row.user_id }).del();
  });
  res.json({ message: 'Password changed. You can log in now.' });
}));

extraRouter.get('/account', requireAuth, route(async (_req, res) => {
  const u = await db('users').where({ id: res.locals.userId }).first();
  res.json({ email: u.email ?? '', onBoard: Boolean(u.on_board) });
}));

extraRouter.put('/account', limiter, requireAuth, route(async (req, res) => {
  const { email, onBoard, password } = z.object({ email: z.union([z.literal(''), z.string().email('Enter a valid email').max(190)]), onBoard: z.boolean(), password: z.string().max(72) }).parse(req.body);
  const u = await db('users').where({ id: res.locals.userId }).first();
  // Password check stops a stolen session from redirecting reset emails.
  if (!(await bcrypt.compare(password, u.password_hash))) throw new HttpError(403, 'Wrong password');
  await db('users').where({ id: u.id }).update({ email: email || null, on_board: onBoard });
  res.json({ message: 'Saved.' });
}));

extraRouter.get('/leaderboard', route(async (_req, res) => {
  const now = today();
  const rows: { username: string; entry_date: string }[] = await db('entries')
    .join('users', 'users.id', 'entries.user_id').where('users.on_board', true)
    .where('entry_date', '>=', addDays(now, -365)).select('username', 'entry_date');
  const dates = new Map<string, Set<string>>();
  for (const r of rows) dates.set(r.username, (dates.get(r.username) ?? new Set()).add(r.entry_date));
  const top = [...dates].map(([name, set]) => {
    let day = set.has(now) ? now : addDays(now, -1);
    let streak = 0;
    for (; set.has(day); day = addDays(day, -1)) streak++;
    return { name, streak };
  }).filter((p) => p.streak > 0).sort((a, b) => b.streak - a.streak || a.name.localeCompare(b.name)).slice(0, 10);
  res.json({ top: top.map((p) => ({ ...p, amount: 'XXX' })) });
}));

extraRouter.post('/password/change', limiter, requireAuth, route(async (req, res) => {
  const { oldPassword, newPassword } = z.object({ oldPassword: z.string().max(72), newPassword: z.string().min(8, 'New password needs at least 8 characters').max(72) }).parse(req.body);
  const u = await db('users').where({ id: res.locals.userId }).first();
  if (!(await bcrypt.compare(oldPassword, u.password_hash))) throw new HttpError(403, 'Old password is wrong');
  await db('users').where({ id: u.id }).update({ password_hash: await bcrypt.hash(newPassword, 12) });
  // Sign out every other device.
  await db('sessions').where({ user_id: u.id }).whereNot({ token_hash: res.locals.tokenHash }).del();
  res.json({ message: 'Password changed.' });
}));
