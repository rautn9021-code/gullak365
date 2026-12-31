import { createHash } from 'node:crypto';
import { db } from '../db.js';
import { HttpError, route } from './errors.js';

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

export const requireAuth = route(async (req, res, next) => {
  const tokenHash = sha256(req.get('authorization')?.replace(/^Bearer /, '') ?? '');
  const session = await db('sessions').where({ token_hash: tokenHash }).first();
  if (!session) throw new HttpError(401, 'Please log in again');
  res.locals = { userId: session.user_id, tokenHash };
  next();
});
