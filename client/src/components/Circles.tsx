import { useCallback, useEffect, useState } from 'react';
import { getToken } from '../utils/api';
import { call } from './Extras';

interface Member { name: string; you: boolean; streak: number; savedToday: boolean }
interface Circle { id: number; name: string; code: string; members: Member[] }
const whatsapp = (text: string) => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

export default function Circles() {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [name, setName] = useState('');
  const [invite, setInvite] = useState(localStorage.getItem('gullak365:invite'));
  const [error, setError] = useState('');
  const load = useCallback(() => call('/circles').then((r: { circles: Circle[] }) => setCircles(r.circles)).catch((e: Error) => setError(e.message)), []);
  useEffect(() => { if (getToken()) void load(); }, [load]);

  const act = async (path: string, method: string, body?: object) => {
    try { setError(''); await call(path, method, body); await load(); return true; }
    catch (e) { setError((e as Error).message); return false; }
  };
  const clearInvite = () => { localStorage.removeItem('gullak365:invite'); setInvite(null); };

  if (!getToken()) return <main className="mx-auto max-w-lg p-4"><section>{invite ? 'You are invited! ' : ''}Create an account or log in on the My gullak tab, then open Circles.</section></main>;

  return (
    <main className="mx-auto max-w-lg space-y-4 p-4">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold">Accountability Circles</h1>
        {invite && <>
          <button className="btn w-full" onClick={async () => (await act('/circles/join', 'POST', { code: invite })) && clearInvite()}>Join the circle I was invited to</button>
          <button className="w-full text-sm underline" onClick={clearInvite}>Ignore invite</button>
        </>}
        <input className="field" placeholder="College Friends 2027" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} aria-label="Circle name" />
        <button className="btn w-full" onClick={async () => (await act('/circles', 'POST', { name })) && setName('')}>Create private circle</button>
        <p className="text-red-700">{error}</p>
      </section>
      {circles.map((c) => (
        <section key={c.id} className="space-y-2">
          <h2 className="text-xl font-bold">{c.name}</h2>
          {c.members.map((m) => (
            <div key={m.name} className="flex items-center gap-2 rounded-2xl bg-white p-3">
              <span className="flex-1"><b>{m.name}{m.you && ' (You)'}</b><br /><small>🔥 {m.streak} • {m.savedToday ? '✅ Saved today' : '⏳ Waiting'} • ₹ • • • •</small></span>
              {!m.you && !m.savedToday && <button className="btn-alt" onClick={() => whatsapp(`Hey ${m.name}! 🪁 Don’t break your Gullak365 streak. Drop something in your gullak and log it today: ${location.origin}`)}>Nudge</button>}
            </div>
          ))}
          <button className="btn-alt w-full" onClick={() => whatsapp(`Join my Gullak365 circle “${c.name}”: ${location.origin}/join/${c.code}`)}>Invite on WhatsApp</button>
          <p className="break-all text-xs">{location.origin}/join/{c.code}</p>
          <button className="text-sm underline" onClick={() => window.confirm(`Leave ${c.name}?`) && act(`/circles/${c.id}/me`, 'DELETE')}>Leave circle</button>
        </section>
      ))}
    </main>
  );
}
