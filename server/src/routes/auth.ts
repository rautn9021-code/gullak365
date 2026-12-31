import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { config } from '../config.js';
import { db } from '../db.js';
import { requireAuth, sha256 } from '../middleware/auth.js';
import { HttpError, route } from '../middleware/errors.js';
import { getProfile } from '../services/profile.js';

const credentials = z.object({
  username: z.string().trim().regex(/^\w{3,24}$/, 'Username: 3 to 24 letters, numbers or _'),
  password: z.string().min(8, 'Password needs at least 8 characters').max(72, 'Password is too long'),
});
const registration = credentials.extend({ mode: z.enum(['starter', 'steady', 'ladder', 'custom']), email: z.union([z.literal(''), z.string().email('Enter a valid email').max(190)]).optional() });

async function startSession(userId: number) {
  const token = randomBytes(32).toString('hex');
  await db('sessions').insert({ token_hash: sha256(token), user_id: userId });
  return { token, data: await getProfile(userId) };
}

export const authRouter = Router();
const limiter = rateLimit({ windowMs: 15 * 60_000, limit: 30, message: { error: 'Too many attempts. Try again later.' } });

authRouter.post('/register', limiter, route(async (req, res) => {
  const { username, password, mode, email } = registration.parse(req.body);
  try {
    const [id] = await db('users').insert({ username, mode, email: email || null, password_hash: await bcrypt.hash(password, 12), start_date: config.startDate });
    res.status(201).json(await startSession(id));
  } catch (e) {
    if ((e as { code?: string }).code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Username is taken');
    throw e;
  }
}));

authRouter.post('/login', limiter, route(async (req, res) => {
  const { username, password } = credentials.parse(req.body);
  const user = await db('users').where({ username }).first();
  if (!user || !(await bcrypt.compare(password, user.password_hash))) throw new HttpError(401, 'Wrong username or password');
  res.json(await startSession(user.id));
}));

authRouter.post('/logout', requireAuth, route(async (_req, res) => {
  await db('sessions').where({ token_hash: res.locals.tokenHash }).del();
  res.json({ ok: true });
}));
