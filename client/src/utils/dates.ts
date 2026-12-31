const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');
const utc = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const addDays = (key: string, n: number) => new Date(utc(key) + n * DAY).toISOString().slice(0, 10);
export const diffDays = (from: string, to: string) => Math.round((utc(to) - utc(from)) / DAY);
export const pretty = (key: string) =>
  new Date(utc(key)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);
