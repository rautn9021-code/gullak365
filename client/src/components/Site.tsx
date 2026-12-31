import { useEffect, useState } from 'react';
import App from '../App';
import { Account, Password, Ticker } from './Extras';
import Champions from './Champions';
import Circles from './Circles';
import Reminders from './Reminders';

// Invite links arrive as /join/CODE: remember the code until the person is logged in.
const invite = location.pathname.match(/^\/join\/([\w-]+)/);
if (invite) {
  localStorage.setItem('gullak365:invite', invite[1]);
  history.replaceState(null, '', '/#circles');
}
if (localStorage.getItem('gullak365:hideTotal') !== 'off') document.body.classList.add('hide-total');

const PAGES = [['', 'My gullak'], ['about', 'What is it?'], ['how', 'How to use'], ['dream', 'Calculator'], ['champions', 'Champions'], ['circles', 'Circles'], ['account', 'Account']] as const;

const STEPS = [
  ['Create your account', 'Pick a username, a password and a challenge. Add your email on the Account tab so you can reset your password.'],
  ['Put money aside', 'Use a real gullak, a jar or an envelope. The app never touches your money.'],
  ['Log it the same day', 'Only today can be logged, until midnight India time. Saved nothing? Log ₹0 as an Honest Rest Day.'],
  ['Watch your year fill up', 'Each logged day turns a square green and builds your streak.'],
  ['Share and invite', 'Download your card and post it. Your total stays hidden unless you choose to show it.'],
];

const FAQ = [
  ['What is a gullak?', 'A piggy bank, traditionally made of clay.'],
  ['Do you hold my money?', 'No. There are no bank links, UPI or payments. You keep every rupee.'],
  ['Are there rewards or prizes?', 'No. What you saved is the reward.'],
  ['What if I miss a day?', 'That square stays empty and your streak restarts. Come back the next day.'],
  ['When does it start?', 'Day 1 is 1 January 2027.'],
];

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default function Site() {
  const [page, setPage] = useState(location.hash.slice(1));
  const [daily, setDaily] = useState(20);

  useEffect(() => {
    const change = () => { setPage(location.hash.slice(1)); scrollTo(0, 0); };
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);

  const home = !['about', 'how', 'dream', 'champions', 'circles', 'account', 'forgot'].includes(page) && !page.startsWith('reset/');

  return (
    <>
      <nav className="mx-auto flex max-w-lg gap-1 overflow-x-auto px-4 pt-4">
        {PAGES.map(([id, label]) => (
          <a key={label} href={`#${id}`} aria-current={(home ? '' : page) === id ? 'page' : undefined}
            className="flex-1 whitespace-nowrap rounded-full px-3 py-2 text-center text-sm font-bold text-slate-300 aria-[current=page]:bg-amber-400 aria-[current=page]:text-slate-900">
            {label}
          </a>
        ))}
      </nav>

      {home && <Ticker />}

      <div hidden={!home}><App /></div>

      {page === 'champions' && <Champions />}
      {page === 'circles' && <Circles />}
      {page === 'account' && <><Account /><Reminders /></>}
      <style>{'.hide-total main header p.text-5xl { filter: blur(14px); user-select: none; }'}</style>
      {page === 'forgot' && <Password />}
      {page.startsWith('reset/') && <Password key={page} token={page.slice(6)} />}

      {page === 'about' && (
        <main className="mx-auto max-w-lg space-y-4 p-4">
          <section>
            <h1 className="text-3xl font-bold leading-tight">One year. One habit. Your own money.</h1>
            <p className="mt-2">Gullak365 is a free daily diary for your savings. You save in real life, then record it honestly here.</p>
          </section>
          <section className="space-y-2">
            {FAQ.map(([q, a]) => (
              <details key={q} className="rounded-xl border p-3">
                <summary className="cursor-pointer font-bold">{q}</summary>
                <p className="mt-1">{a}</p>
              </details>
            ))}
          </section>
          <a href="#" className="btn">Start my gullak</a>
        </main>
      )}

      {page === 'how' && (
        <main className="mx-auto max-w-lg space-y-4 p-4">
          <section>
            <h1 className="mb-3 text-3xl font-bold">How to use</h1>
            <ol className="space-y-4">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 font-bold">{i + 1}</span>
                  <div><h2 className="font-bold">{title}</h2><p className="text-slate-600">{text}</p></div>
                </li>
              ))}
            </ol>
          </section>
          <a href="#" className="btn">Start my gullak</a>
        </main>
      )}

      {page === 'dream' && (
        <main className="mx-auto max-w-lg space-y-4 p-4">
          <section className="text-center">
            <h1 className="text-3xl font-bold">What could your year hold?</h1>
            <label className="mt-4 block">I can save <b>{rupees(daily)}</b> a day
              <input type="range" min={5} max={500} step={5} value={daily} onChange={(e) => setDaily(Number(e.target.value))} className="w-full accent-amber-500" />
            </label>
            <p className="my-2 text-5xl font-bold text-amber-700">{rupees(daily * 365)}</p>
            <p>in 365 days, if you never miss one.</p>
            <dl className="mt-4 grid grid-cols-3 gap-2">
              {[30, 100, 200].map((d) => (
                <div key={d} className="rounded-xl bg-amber-50 p-2"><dt className="text-sm">By day {d}</dt><dd className="font-bold">{rupees(daily * d)}</dd></div>
              ))}
            </dl>
          </section>
          <a href="#" className="btn">Start my gullak</a>
        </main>
      )}
    </>
  );
}
