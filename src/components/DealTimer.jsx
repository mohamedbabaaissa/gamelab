import { useEffect, useState } from 'react';

export function useDealCountdown(endsAt) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const deadline = Date.parse(endsAt);
    if (!endsAt || !Number.isFinite(deadline)) return undefined;
    const update = () => {
      const current = Date.now();
      setNow(current);
      return current >= deadline;
    };
    if (update()) return undefined;
    const interval = window.setInterval(() => { if (update()) window.clearInterval(interval); }, 1000);
    return () => window.clearInterval(interval);
  }, [endsAt]);

  const deadline = Date.parse(endsAt);
  const expired = Boolean(endsAt && Number.isFinite(deadline) && now > 0 && now >= deadline);
  const totalSeconds = Math.max(0, Math.floor((deadline - now) / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value) => String(value).padStart(2, '0');
  const text = !endsAt || now === 0 || !Number.isFinite(deadline) ? '' : `${days ? `${days}d ` : ''}${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return { expired, text };
}

export function DealTimer({ countdown, className = '' }) {
  if (!countdown?.text || countdown.expired) return null;
  return <span className={`deal-timer ${className}`} aria-label={`Deal ends in ${countdown.text}`} title={`Deal ends in ${countdown.text}`}>
    <span aria-hidden="true">⏱</span> {countdown.text}
  </span>;
}
