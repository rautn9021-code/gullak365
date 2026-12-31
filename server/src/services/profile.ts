import { db } from '../db.js';

export async function getProfile(userId: number) {
  const user = await db('users').where({ id: userId }).first();
  const rows = await db('entries').where({ user_id: userId });
  const entries = Object.fromEntries(rows.map((r) => [r.entry_date, { amount: Number(r.amount), note: r.note ?? undefined, loggedAt: r.logged_at }]));
  return { version: 1, name: user.username, mode: user.mode, startDate: user.start_date, entries };
}
