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
});

export const apiRouter = Router();

apiRouter.get('/me', requireAuth, route(async (_req, res) => {
  res.json({ data: await getProfile(res.locals.userId) });
}));

apiRouter.put('/entries/today', requireAuth, route(async (req, res) => {
  const { date, amount, note } = body.parse(req.body);
  const now = today();
  const { start_date } = await db('users').where({ id: res.locals.userId }).first();
  if (date !== now || now < start_date || now > addDays(start_date, 364)) throw new HttpError(422, 'Only today can be logged');
  await db('entries')
    .insert({ user_id: res.locals.userId, entry_date: now, amount, note: note ?? null })
    .onConflict(['user_id', 'entry_date'])
    .merge({ amount, note: note ?? null, logged_at: db.fn.now() });
  res.json({ data: await getProfile(res.locals.userId) });
}));
