import { useState } from 'react';
import { X } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { Entry } from '../types';

interface Props { day: number; existing?: Entry; suggested: number | null; onSave: (e: Entry) => Promise<boolean>; onClose: () => void }

export default function LogModal({ day, existing, suggested, onSave, onClose }: Props) {
  const [amount, setAmount] = useState(String(existing?.amount ?? suggested ?? ''));
  const [note, setNote] = useState(existing?.note ?? '');
  const [error, setError] = useState('');
  const [step, setStep] = useState<'ask' | 'wait' | 'money' | 'rest'>('ask');
  const value = step === 'rest' ? 0 : Number(amount);
  const valid = (step === 'rest' || (amount.trim() !== '' && value > 0)) && Number.isFinite(value) && value >= 0 && value <= 10_000_000;

  const submit = async () => {
    if (!valid) return;
    const ok = await onSave({ physicalConfirmed: step === 'money', amount: Math.round(value * 100) / 100, note: note.trim() || undefined, loggedAt: new Date().toISOString() });
    if (!ok) return setError('Not saved. Check your connection, then try again.');
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.7 }, disableForReducedMotion: true });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-10 flex items-end justify-center bg-slate-900/60 p-4 sm:items-center">
      <div role="dialog" aria-modal="true" aria-label="Log today" className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Day {day}: what did you save?</h2>
          <button onClick={onClose} aria-label="Close"><X /></button>
        </div>
        {(step === 'ask' || step === 'wait') ? (
          <>
            <p className="text-lg">{step === 'ask' ? 'Did you already put today’s cash or coins into your physical gullak?' : 'Go drop it in. This will wait for you. 🪙'}</p>
            <button className="btn w-full" onClick={() => setStep('money')}>Yes, it’s inside my gullak</button>
            {step === 'ask' && <button className="btn-alt w-full" onClick={() => setStep('wait')}>No, I’ll put it in first</button>}
            <button className="w-full text-sm underline" onClick={() => setStep('rest')}>Nothing today? Log a ₹0 rest day</button>
          </>
        ) : (<>
        {step === 'money' && <label className="block">Amount in ₹
          <input autoFocus type="number" inputMode="decimal" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} className="field" />
        </label>}
        <label className="block">Note (optional)
          <input maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} className="field" />
        </label>
        {step === 'rest' && <p className="text-sm text-amber-700">Honest Rest Day. It still counts as showing up.</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="btn w-full" disabled={!valid} onClick={submit}>Seal today 🔒</button>
        <p className="text-center text-xs">A sealed entry cannot be changed.</p>
        </>)}
      </div>
    </div>
  );
}
