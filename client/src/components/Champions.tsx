import { useEffect, useState } from 'react';
import { call } from './Extras';

const PERIODS = [['week', 'This Week'], ['month', 'This Month'], ['quarter', 'Quarter'], ['half', '6 Months'], ['year', 'Full Year']] as const;
interface Champion { name: string; streak: number; logged: number; total: number; percent: number }

export default function Champions() {
  const [period, setPeriod] = useState<(typeof PERIODS)[number][0]>('week');
  const [top, setTop] = useState<Champion[]>([]);
  const [status, setStatus] = useState('');
  const [hide, setHide] = useState(localStorage.getItem('gullak365:hideTotal') !== 'off');

  useEffect(() => {
    let current = true;
    setStatus('Loading…'); setTop([]);
    call(`/champions?period=${period}`)
      .then((r: { top: Champion[] }) => { if (current) { setTop(r.top); setStatus(r.top.length ? '' : 'No champions yet. Be the first.'); } })
      .catch((e: Error) => current && setStatus(e.message));
    return () => { current = false; };
  }, [period]);

  const toggle = (on: boolean) => {
    setHide(on);
    localStorage.setItem('gullak365:hideTotal', on ? 'on' : 'off');
    document.body.classList.toggle('hide-total', on);
  };

  return (
    <main className="mx-auto max-w-lg p-4"><section className="space-y-3">
      <h1 className="text-3xl font-bold">Consistency Hall of Fame</h1>
      <p className="text-sm">Ranked by habit, never by rupees.</p>
      <div className="flex flex-wrap gap-2">
        {PERIODS.map(([id, label]) => (
          <button key={id} aria-pressed={period === id} onClick={() => setPeriod(id)} className="rounded-full border bg-white px-3 py-1 text-sm font-bold aria-pressed:bg-sky-700 aria-pressed:text-white">{label}</button>
        ))}
      </div>
      <ol className="space-y-2">
        {top.map((p, i) => (
          <li key={p.name} className="rounded-2xl bg-white p-3">
            <b>{['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`} {p.name}</b>
            <p className="text-sm">{p.percent}% consistent • {p.logged}/{p.total} days logged • 🔥 {p.streak}</p>
          </li>
        ))}
      </ol>
      <p>{status}</p>
      <label className="flex gap-2"><input type="checkbox" checked={hide} onChange={(e) => toggle(e.target.checked)} />Hide my total amount on my dashboard</label>
    </section></main>
  );
}
