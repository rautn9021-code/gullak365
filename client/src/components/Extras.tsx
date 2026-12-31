import { useEffect, useState } from 'react';
import { getToken } from '../utils/api';
import PasswordInput from './PasswordInput';

export async function call(path: string, method = 'GET', body?: object) {
  const res = await fetch(`/api${path}`, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken() ?? ''}` }, body: body && JSON.stringify(body) });
  const json = await res.json().catch(() => ({ error: 'Server error' }));
  if (!res.ok) throw new Error(json.error ?? 'Server error');
  return json;
}
const me = (): string => {
  try { return JSON.parse(localStorage.getItem('gullak365:v1') ?? '{}').name ?? ''; } catch { return ''; }
};

export function Ticker() {
  const [top, setTop] = useState<{ name: string; streak: number }[]>([]);
  useEffect(() => { call('/leaderboard').then((r) => setTop(r.top)).catch(() => undefined); }, []);
  const names = top.map((p, i) => `${i + 1}. ${p.name}${p.name === me() ? ' (You)' : ''}, ${p.streak} day streak, ₹XXX`).join('   •   ');
  return (
    <a href="#champions" className="ticker mx-auto mt-3 block max-w-lg overflow-hidden whitespace-nowrap rounded-full border border-orange-300 bg-orange-50 py-2 text-sm font-bold">
      <span>🪁 See leaderboard → {names || 'Be the first on the board'}</span>
    </a>
  );
}
const wrap = 'mx-auto max-w-lg space-y-4 p-4';

export function Board() {
  const [top, setTop] = useState<{ name: string; streak: number; amount: string }[]>();
  const [error, setError] = useState('');
  useEffect(() => { call('/leaderboard').then((r) => setTop(r.top)).catch((e: Error) => setError(e.message)); }, []);
  return (
    <main className={wrap}><section>
      <h1 className="text-3xl font-bold">Top 10 streaks 🪁</h1>
      <p className="text-slate-600">Amounts stay secret. Log today to get on the board.</p>
      <ol className="mt-4 space-y-2">
        {top?.map((p, i) => (
          <li key={p.name} className="row flex items-center gap-3 rounded-2xl border p-3">
            <span className="w-8 text-xl font-bold">{['🥇', '🥈', '🥉'][i] ?? i + 1}</span>
            <span className="flex-1 break-all font-bold">{p.name}{p.name === me() && ' (You)'}</span>
            <span className="text-right">{p.streak} days<br /><small>₹ {p.amount}</small></span>
          </li>
        ))}
      </ol>
      <p>{error || (top ? (top.length ? '' : 'No streaks yet. Be the first.') : 'Loading…')}</p>
    </section></main>
  );
}

export function Account() {
  const [email, setEmail] = useState('');
  const [onBoard, setOnBoard] = useState(false);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => { if (getToken()) call('/account').then((r) => { setEmail(r.email); setOnBoard(r.onBoard); }).catch((e: Error) => setMessage(e.message)); }, []);
  if (!getToken()) return <main className={wrap}><section>Log in on the My gullak tab first.</section></main>;
  const [oldPassword, setOld] = useState('');
  const [newPassword, setNew] = useState('');
  const [changed, setChanged] = useState('');
  const change = () => call('/password/change', 'POST', { oldPassword, newPassword }).then((r) => { setChanged(r.message); setOld(''); setNew(''); }).catch((e: Error) => setChanged(e.message));
  const save = () => call('/account', 'PUT', { email, onBoard, password }).then((r) => setMessage(r.message)).catch((e: Error) => setMessage(e.message));
  return (
    <main className={wrap}><section className="space-y-3">
      <h1 className="text-3xl font-bold">Account</h1>
      <label className="block">Email for password reset<input type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="flex gap-2"><input type="checkbox" checked={onBoard} onChange={(e) => setOnBoard(e.target.checked)} />Show my username and streak on the public leaderboard</label>
      <label className="block">Your password, to confirm<PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      <button className="btn w-full" onClick={save}>Save</button>
      <p aria-live="polite">{message}</p>
    </section>
    <section className="space-y-3">
      <h2 className="text-2xl font-bold">Change password</h2>
      <label className="block">Old password<PasswordInput value={oldPassword} onChange={(e) => setOld(e.target.value)} /></label>
      <label className="block">New password<PasswordInput value={newPassword} onChange={(e) => setNew(e.target.value)} /></label>
      <button className="btn w-full" onClick={change}>Change password</button>
      <p aria-live="polite">{changed}</p>
    </section></main>
  );
}

export function Password({ token }: { token?: string }) {
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const send = () => (token ? call('/password/reset', 'POST', { token, password: value }) : call('/password/forgot', 'POST', { username: value }))
    .then((r) => setMessage(r.message)).catch((e: Error) => setMessage(e.message));
  return (
    <main className={wrap}><section className="space-y-3">
      <h1 className="text-3xl font-bold">{token ? 'Set a new password' : 'Forgot password'}</h1>
      <label className="block">{token ? 'New password' : 'Username or email'}{token ? <PasswordInput value={value} onChange={(e) => setValue(e.target.value)} /> : <input className="field" value={value} onChange={(e) => setValue(e.target.value)} />}</label>
      <button className="btn w-full" onClick={send}>{token ? 'Change password' : 'Email me a reset link'}</button>
      <p aria-live="polite">{message}</p>
      <a href="#" className="underline">Back to log in</a>
    </section></main>
  );
}
