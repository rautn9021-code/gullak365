import { useEffect, useState } from 'react';
import { getToken } from '../utils/api';
import { call } from './Extras';

const toBytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export default function Reminders() {
  const [enabled, setEnabled] = useState(false);
  const [time, setTime] = useState('09:00');
  const [key, setKey] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (getToken()) call('/reminders').then((r) => { setEnabled(r.enabled); setTime(r.time); setKey(r.publicKey); }).catch((e: Error) => setMessage(e.message));
  }, []);
  if (!getToken()) return null;

  const save = async (on: boolean) => {
    try {
      let subscription: PushSubscriptionJSON | undefined;
      if (on) {
        if (!key) throw new Error('Reminders are not set up on the server yet.');
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('This browser does not support reminders. On iPhone, add the app to your Home Screen first.');
        if ((await Notification.requestPermission()) !== 'granted') throw new Error('Allow notifications in your browser settings.');
        const worker = await navigator.serviceWorker.getRegistration();
        if (!worker) throw new Error('Reminders work only in the built app, not the dev server.');
        const sub = (await worker.pushManager.getSubscription()) ?? (await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(key) }));
        subscription = sub.toJSON();
      }
      const r = await call('/reminders', 'PUT', { enabled: on, time, subscription });
      setEnabled(on); setMessage(r.message);
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <main className="mx-auto max-w-lg p-4"><section className="space-y-3">
      <h2 className="text-2xl font-bold">Reminders</h2>
      <label className="flex gap-2"><input type="checkbox" checked={enabled} onChange={(e) => save(e.target.checked)} />Send me reminders</label>
      <label className="block">Morning reminder time (IST)<input type="time" className="field" value={time} onChange={(e) => setTime(e.target.value)} /></label>
      {enabled && <button className="btn w-full" onClick={() => save(true)}>Save time</button>}
      <p className="text-sm">If you have not logged, you also get nudges at 8:00 PM and 10:30 PM.</p>
      <p aria-live="polite">{message}</p>
    </section></main>
  );
}
