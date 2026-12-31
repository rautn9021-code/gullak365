import { useState } from 'react';
import { MODES, type AppData, type Mode } from '../types';
import { api } from '../utils/api';

export default function Onboarding({ onStart }: { onStart: (d: AppData) => void }) {
  const [isNew, setNew] = useState(true);
  const [username, setName] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<Mode>('starter');
  const [error, setError] = useState('');
  const submit = async () => {
    try {
      onStart(await api(isNew ? 'register' : 'login', { username, password, mode }));
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <div className="space-y-4">
      <h1 className="text-4xl font-bold text-emerald-900">Gullak365</h1>
      <p>Log what you saved each day. Log in on any device to see it.</p>
      <label className="block">Username
        <input className="field" autoCapitalize="none" maxLength={24} value={username} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block">Password (8 or more characters)
        <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {isNew && (
        <select aria-label="Challenge" className="field" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
          {(Object.keys(MODES) as Mode[]).map((m) => <option key={m} value={m}>{MODES[m]}</option>)}
        </select>
      )}
      <button className="btn w-full" onClick={submit}>{isNew ? 'Create account' : 'Log in'}</button>
      <button className="btn-alt w-full" onClick={() => { setNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
      <p className="text-red-700" aria-live="polite">{error}</p>
    </div>
  );
}
