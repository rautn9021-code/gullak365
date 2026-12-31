import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import Onboarding from './components/Onboarding';
import Grid365 from './components/Grid365';
import LogModal from './components/LogModal';
import ShareCard from './components/ShareCard';
import { MODES, type AppData, type Entry } from './types';
import { exportBackup, load, save } from './utils/storage';
import { inr, pretty, todayKey } from './utils/dates';
import { api, clearSession, getToken } from './utils/api';
import { getStats, target } from './utils/stats';

export default function App() {
  const [data, setData] = useState<AppData | null>(() => (getToken() ? load() : null));
  const [today, setToday] = useState(todayKey);
  const [logDate, setLogDate] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const tick = () => setToday(todayKey());
    const timer = setInterval(tick, 15_000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, []);

  const update = (next: AppData) => { save(next); setData(next); };

  // Pull the latest from MySQL on open and on each return to the app.
  useEffect(() => {
    const sync = () => { if (getToken() && !document.hidden) api('me').then(update).catch((e: Error) => setMessage(e.message)); };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  const logout = async () => {
    await api('logout').catch(() => undefined);
    clearSession();
    setData(null);
  };
  const shell = 'mx-auto max-w-lg space-y-6 p-4';

  if (!data) return <main className={shell}><Onboarding onStart={update} /></main>;

  const stats = getStats(data, today);
  const openToday = () => stats.active && !data.entries[today] && setLogDate(today);
  // Re-read the clock at save time so a modal left open past midnight cannot backfill.
  const saveEntry = async (entry: Entry) => {
    try {
      update(await api('log', { date: logDate, amount: entry.amount, note: entry.note, physicalConfirmed: entry.physicalConfirmed }));
      return true;
    } catch (e) {
      setMessage((e as Error).message);
      return false;
    }
  };

  return (
    <main className={shell}>
      <header>
        <h1 className="break-words text-3xl font-bold">{data.name}</h1>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-900">{MODES[data.mode]}</span>
        <p className="mt-4 text-5xl font-bold text-emerald-800">{inr(stats.total)}</p>
        <p>total saved</p>
        <dl className="mt-3 grid grid-cols-3 gap-2 border-y py-3 text-center">
          {[['Streak', `${stats.streak} days`], ['Consistency', `${stats.consistency}%`], ['Days logged', `${stats.count} / 365`]].map(([k, v]) => (
            <div key={k}><dt className="text-sm text-slate-600">{k}</dt><dd className="text-xl font-bold">{v}</dd></div>
          ))}
        </dl>
      </header>
      <button className="btn w-full" disabled={!stats.active || !!data.entries[today]} onClick={openToday}>
        {stats.index < 0 ? `Day 1 opens ${pretty(data.startDate)}` : !stats.active ? 'Challenge complete' : data.entries[today] ? 'Sealed for today 🔒' : 'Log today'}
      </button>
      <Grid365 data={data} stats={stats} today={today} onToday={openToday} />
      <ShareCard logged={stats.keys.map((k) => !!data.entries[k])} name={data.name} day={stats.day} streak={stats.streak} total={stats.total} />
      <section className="space-y-2">
        <h2 className="text-xl font-bold">Account</h2>
        <p className="text-sm text-slate-600">Your entries are saved to your account.</p>
        <div className="grid gap-2">
          <button className="btn-alt" onClick={() => exportBackup(data)}><Download size={18} />Export Backup (JSON)</button>
          <button className="btn-alt" onClick={logout}>Log out</button>
        </div>
        <p aria-live="polite">{message}</p>
      </section>
      {logDate === today && (
        <LogModal day={stats.day} existing={data.entries[today]} suggested={target(data.mode, stats.day)} onSave={saveEntry} onClose={() => setLogDate(null)} />
      )}
    </main>
  );
}
