import { useState } from 'react';
import type { AppData } from '../types';
import type { Stats } from '../utils/stats';
import { inr, pretty } from '../utils/dates';

interface Props { data: AppData; stats: Stats; today: string; onToday: () => void }

export default function Grid365({ data, stats, today, onToday }: Props) {
  const [info, setInfo] = useState('Tap a date to see its details.');
  const months = new Map<string, { key: string; day: number }[]>();
  stats.keys.forEach((key, i) => {
    const id = key.slice(0, 7);
    months.set(id, [...(months.get(id) ?? []), { key, day: i + 1 }]);
  });
  const describe = (key: string, day: number) => {
    const e = data.entries[key];
    const status = e ? `${inr(e.amount)}${e.note ? `, ${e.note}` : ''}` : key < today ? 'missed' : key === today ? 'not logged yet' : 'locked';
    return `Day ${day}, ${pretty(key)}: ${status}`;
  };

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="text-2xl font-bold">Your year</h2>
        <p className="font-bold">{stats.count} / 365</p>
      </div>
      <progress className="h-2 w-full accent-emerald-500" max={365} value={stats.count} aria-label="Days logged" />
      <p className="my-2 rounded-xl bg-white p-2 text-center text-sm font-bold" aria-live="polite">{info}</p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {[...months].map(([id, days]) => (
          <div key={id} className="rounded-2xl bg-white p-2 shadow-sm">
            <h3 className="text-center text-sm font-bold">
              {new Date(`${id}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })}
            </h3>
            <div className="grid grid-cols-7 gap-0.5 text-center text-[10px]">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => <span key={i} className="text-slate-400">{w}</span>)}
              {days.map(({ key, day }, i) => {
                const isToday = key === today;
                const color = data.entries[key] ? 'bg-emerald-500 text-white' : isToday ? 'bg-amber-400' : key < today ? 'bg-rose-100' : 'bg-slate-100';
                return (
                  <button
                    key={key}
                    aria-label={describe(key, day)}
                    title={describe(key, day)}
                    onClick={() => { setInfo(describe(key, day)); if (isToday) onToday(); }}
                    style={i === 0 ? { gridColumnStart: new Date(`${key}T00:00:00Z`).getUTCDay() + 1 } : undefined}
                    className={`aspect-square rounded ${color} ${isToday ? 'font-bold ring-2 ring-orange-500' : ''}`}
                  >
                    {Number(key.slice(8))}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 flex flex-wrap justify-center gap-3 text-xs">
        {[['bg-emerald-500', 'Saved'], ['bg-amber-400', 'Today'], ['bg-rose-100', 'Missed'], ['bg-slate-100', 'Locked']].map(([c, label]) => (
          <span key={label} className="flex items-center gap-1"><i className={`h-3 w-3 rounded ${c}`} />{label}</span>
        ))}
      </p>
    </section>
  );
}
