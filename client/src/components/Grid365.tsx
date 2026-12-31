import { useState } from 'react';
import type { AppData } from '../types';
import type { Stats } from '../utils/stats';
import { inr, pretty } from '../utils/dates';

interface Props { data: AppData; stats: Stats; today: string; onToday: () => void }

export default function Grid365({ data, stats, today, onToday }: Props) {
  const [info, setInfo] = useState('Tap a square to see its day.');
  const describe = (key: string, i: number) => {
    const e = data.entries[key];
    const status = e ? `${inr(e.amount)}${e.note ? `, ${e.note}` : ''}` : key < today ? 'missed, locked' : key === today ? 'not logged yet' : 'locked';
    return `Day ${i + 1}, ${pretty(key)}: ${status}`;
  };
  return (
    <section>
      <h2 className="mb-2 text-xl font-bold">Your year</h2>
      <div className="overflow-x-auto p-1 pb-3">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
          {stats.keys.map((key, i) => {
            const isToday = key === today;
            const color = data.entries[key] ? 'bg-emerald-500' : isToday ? 'bg-amber-400 motion-safe:animate-pulse' : 'bg-slate-200';
            return (
              <button
                key={key}
                ref={isToday ? (el) => el?.scrollIntoView({ block: 'nearest', inline: 'center' }) : undefined}
                title={describe(key, i)}
                aria-label={describe(key, i)}
                onMouseEnter={() => setInfo(describe(key, i))}
                onClick={() => { setInfo(describe(key, i)); if (isToday) onToday(); }}
                className={`h-5 w-5 rounded ${color} ${isToday ? 'ring-2 ring-amber-600' : ''}`}
              />
            );
          })}
        </div>
      </div>
      <p className="text-sm text-slate-600" aria-live="polite">{info}</p>
    </section>
  );
}
