import { useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Share2 } from 'lucide-react';
import { toPng } from 'html-to-image';
import QRCode from 'qrcode';
import { inr } from '../utils/dates';

interface Props { name: string; day: number; streak: number; total: number; logged: boolean[] }

export default function ShareCard({ name, day, streak, total, logged }: Props) {
  const card = useRef<HTMLDivElement>(null);
  const [reveal, setReveal] = useState(false);
  const [status, setStatus] = useState('');
  const hook = reveal ? 'Here’s what’s in my gullak' : 'Guess what’s in my gullak?';
  // The address the QR opens. Set VITE_PUBLIC_URL to override the current site.
  const url: string = import.meta.env.VITE_PUBLIC_URL || location.origin;
  const isLocal = /\/\/(localhost|127\.|192\.168\.)/.test(url);
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(url, { width: 360, margin: 2 }).then(setQr).catch(() => setQr(''));
  }, [url]);
  const text = [
    hook,
    reveal ? `Saved: ${inr(total)}` : 'The amount stays secret.',
    `Day ${day} of 365, streak: ${streak}`,
    isLocal ? 'Want to start your own? Ask me!' : `Want to start your own? ${url}`,
  ].filter(Boolean).join('\n');

  const download = async () => {
    if (!card.current) return;
    try {
      const href = await toPng(card.current, { pixelRatio: 3 });
      Object.assign(document.createElement('a'), { href, download: `gullak365-day-${day}.png` }).click();
      setStatus('PNG downloaded.');
    } catch {
      setStatus('Could not make the image. Take a screenshot instead.');
    }
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setStatus('Copied. Paste it into your status.');
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setStatus('Sharing is blocked here. Download the PNG instead.');
    }
  };

  return (
    <section className="space-y-3">
      <div className="mx-auto max-w-sm">
      <div ref={card} className="overflow-hidden rounded-3xl bg-gradient-to-b from-indigo-950 via-purple-900 to-rose-800 p-6 text-center text-white">
        <p className="break-words font-bold text-amber-300">{name}’s secret stash</p>
        <h3 className="mt-1 text-4xl font-bold leading-tight">{hook}</h3>

        <svg viewBox="0 0 200 208" className="mx-auto my-3 w-52" aria-hidden="true">
          <circle cx="100" cy="112" r="92" fill="#fbbf24" opacity=".15" />
          <ellipse cx="100" cy="118" rx="72" ry="64" fill="#c2643f" />
          <rect x="66" y="42" width="68" height="28" rx="10" fill="#d97b52" />
          <rect x="80" y="51" width="40" height="7" rx="3" fill="#431407" />
          <circle cx="100" cy="24" r="19" fill="#fbbf24" stroke="#fde68a" strokeWidth="4" />
          <text x="100" y="32" textAnchor="middle" fontSize="23" fontWeight="700" fill="#78350f">₹</text>
          <path d="M34 108q66 24 132 0" fill="none" stroke="#fde68a" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" />
          <text x="100" y="160" textAnchor="middle" fontSize="38" fontWeight="700" fill="#fff7ed">{reveal ? '★' : '?'}</text>
        </svg>

        {/* The real amount is left out entirely while hidden, so it cannot show up in the image. */}
        <p className="break-words rounded-2xl border-2 border-dashed border-amber-300 py-2 text-4xl font-bold text-amber-300">
          {reveal ? inr(total) : '₹ • • • •'}
        </p>

        <div className="my-4 flex flex-wrap justify-center gap-[2px]">
          {logged.map((done, i) => (
            <span key={i} className={`h-1.5 w-1.5 rounded-full ${done ? 'bg-emerald-300' : i === day - 1 ? 'bg-amber-300' : 'bg-white/20'}`} />
          ))}
        </div>

        <p className="text-xl font-bold">Day {day} of 365, streak {streak} 🔥</p>
        <p className="mt-1 text-sm text-rose-100">{365 - day} days to go. Can you keep up?</p>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-3 text-left text-indigo-950">
          {qr && <img src={qr} alt="QR code to join Gullak365" className="h-28 w-28 shrink-0" />}
          <div>
            <p className="text-lg font-bold leading-tight">Want to start your own?</p>
            <p className="mt-1 text-sm leading-tight">Scan to join, or ask me what this is.</p>
            <p className="mt-1 font-bold text-rose-700">Gullak365</p>
          </div>
        </div>
      </div>
      </div>
      {isLocal && <p className="text-sm text-amber-700">Test QR: it opens only on this computer until the app is online.</p>}

      <button className="btn-alt w-full" onClick={() => setReveal(!reveal)}>
        {reveal ? <EyeOff size={18} /> : <Eye size={18} />}{reveal ? 'Hide amount' : 'Show amount'}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn" onClick={download}><Download size={18} />Download PNG</button>
        <button className="btn-alt" onClick={share}><Share2 size={18} />Share text</button>
      </div>
      <p className="text-sm" aria-live="polite">{status}</p>
    </section>
  );
}