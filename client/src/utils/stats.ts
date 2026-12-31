import type { AppData, Mode } from '../types';
import { addDays, diffDays } from './dates';

export const target = (mode: Mode, day: number): number | null =>
  mode === 'starter' ? 10 : mode === 'steady' ? 50 : mode === 'ladder' ? day : null;

export function getStats(data: AppData, today: string) {
  const index = diffDays(data.startDate, today); // 0 = Day 1
  const day = Math.min(Math.max(index + 1, 0), 365);
  const keys = Array.from({ length: 365 }, (_, i) => addDays(data.startDate, i));
  const logged = keys.filter((k) => data.entries[k]);
  const total = logged.reduce((sum, k) => sum + data.entries[k].amount, 0);

  // An unlogged today does not break the streak until midnight.
  let cursor = data.entries[today] ? today : addDays(today, -1);
  let streak = 0;
  while (cursor >= data.startDate && data.entries[cursor]) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  const pending = index >= 0 && index < 365 && !data.entries[today];
  const elapsed = day - (pending ? 1 : 0);
  const consistency = elapsed > 0 ? Math.round((logged.length / elapsed) * 100) : 0;
  return { index, day, keys, total, streak, consistency, count: logged.length, active: index >= 0 && index < 365 };
}
export type Stats = ReturnType<typeof getStats>;
