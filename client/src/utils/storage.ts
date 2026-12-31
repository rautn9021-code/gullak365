import { MODES, type AppData } from '../types';

const KEY = 'gullak365:v1';
const isDate = (s: unknown) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function parseData(raw: string): AppData {
  const d: unknown = JSON.parse(raw);
  if (
    !isObj(d) || d.version !== 1 || typeof d.name !== 'string' ||
    typeof d.mode !== 'string' || !Object.keys(MODES).includes(d.mode) ||
    !isDate(d.startDate) || !isObj(d.entries) ||
    !Object.entries(d.entries).every(([k, e]) =>
      isDate(k) && isObj(e) && typeof e.amount === 'number' && Number.isFinite(e.amount) && e.amount >= 0)
  ) throw new Error('Not a Gullak365 backup');
  return d as unknown as AppData;
}

export function load(): AppData | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseData(raw) : null;
  } catch {
    return null;
  }
}

export function save(data: AppData): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function exportBackup(data: AppData) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'gullak365-backup.json' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
