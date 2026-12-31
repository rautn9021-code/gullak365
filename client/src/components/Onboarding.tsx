import { useState } from 'react';
import { MODES, type AppData, type Mode } from '../types';
import { api, setRemember } from '../utils/api';
import PasswordInput from './PasswordInput';

export default function Onboarding({ onStart }: { onStart: (d: AppData) => void }) {
  const [isNew, setNew] = useState(true);
  const [username, setName] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [mode, setMode] = useState<Mode>('starter');
  const [error, setError] = useState('');
  const [keep, setKeep] = useState(true);
  const submit = async () => {
    if (isNew && !email.includes('@')) return setError('Enter your email. It is used to reset your password.');
    setRemember(keep);
    try {
      onStart(await api(isNew ? 'register' : 'login', { username, password, mode, email: isNew ? email.trim() : undefined }));
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <h1 className="text-4xl font-bold text-emerald-900">Gullak365</h1>
      <p>Log what you saved each day. Log in on any device to see it.</p>
      <label className="block">Username
        <input className="field" name="username" autoComplete="username" autoCapitalize="none" maxLength={24} value={username} onChange={(e) => setName(e.target.value)} />
      </label>
      {isNew && (
        <label className="block">Email (for password reset)
          <input className="field" type="email" name="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
      )}
      <label className="block">Password (8 or more characters)
        <PasswordInput name="password" autoComplete={isNew ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {isNew && (
        <select aria-label="Challenge" className="field" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
          {(Object.keys(MODES) as Mode[]).map((m) => <option key={m} value={m}>{MODES[m]}</option>)}
        </select>
      )}
      <label className="flex gap-2"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />Keep me logged in on this device</label>
      <button type="submit" className="btn w-full">{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" className="btn-alt w-full" onClick={() => { setNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
      {isNew && <p className="text-sm text-slate-600">Your username and streak appear on the leaderboard. You can turn this off under Account.</p>}
      {!isNew && <a href="#forgot" className="block text-center underline">Forgot password?</a>}
      <p className="text-red-700" aria-live="polite">{error}</p>
    </form>
  );
}
