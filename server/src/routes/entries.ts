import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError, route } from '../middleware/errors.js';
import { getProfile } from '../services/profile.js';
import { addDays, today } from '../utils/dates.js';

const body = z.object({
  date: z.string(),
  amount: z.number().finite().min(0).max(10_000_000),
  note: z.string().max(120).optional(),
  physicalConfirmed: z.boolean().default(false),
});

export const apiRouter = Router();

apiRouter.get('/me', requireAuth, route(async (_req, res) => {
  res.json({ data: await getProfile(res.locals.userId) });
}));

apiRouter.put('/entries/today', requireAuth, route(async (req, res) => {
  const { date, amount, note, physicalConfirmed } = body.parse(req.body);
  const now = today();
  const { start_date } = await db('users').where({ id: res.locals.userId }).first();
  if (date !== now || now < start_date || now > addDays(start_date, 364)) throw new HttpError(422, 'Only today can be logged');
  if (amount > 0 && !physicalConfirmed) throw new HttpError(422, 'Put the money in your gullak first');
  try {
    // Insert only: a sealed day can never be overwritten.
    await db('daily_logs').insert({ user_id: res.locals.userId, log_date: now, amount, note: note ?? null, physical_confirmed: amount > 0, is_sealed: true });
  } catch (e) {
    if ((e as { code?: string }).code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Today is already sealed');
    throw e;
  }
  res.json({ data: await getProfile(res.locals.userId) });
}));
