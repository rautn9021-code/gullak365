import { useState } from 'react';
import { MODES, type AppData, type Mode } from '../types';
import { api } from '../utils/api';
import PasswordInput from './PasswordInput';

export default function Onboarding({ onStart }: { onStart: (d: AppData) => void }) {
  const [isNew, setNew] = useState(true);
  const [username, setName] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [mode, setMode] = useState<Mode>('starter');
  const [error, setError] = useState('');
  const submit = async () => {
    if (isNew && !email.includes('@')) return setError('Enter your email. It is used to reset your password.');
    try {
      onStart(await api(isNew ? 'register' : 'login', { username, password, mode, email: isNew ? email.trim() : undefined }));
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
      {isNew && (
        <label className="block">Email (for password reset)
          <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
      )}
      <label className="block">Password (8 or more characters)
        <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} />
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
      {isNew && <p className="text-sm text-slate-600">Your username and streak appear on the leaderboard. You can turn this off under Account.</p>}
      {!isNew && <a href="#forgot" className="block text-center underline">Forgot password?</a>}
      <p className="text-red-700" aria-live="polite">{error}</p>
    </div>
  );
}
