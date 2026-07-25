'use client';

import { useAuction } from './auction-context';

function splitRemaining(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function TimeCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-[2.75rem] flex-col items-center rounded-lg border border-white/10 bg-white/10 px-2 py-1.5">
      <span className="text-base font-bold leading-none text-white tabular-nums">{value}</span>
      <span className="mt-1 text-[9px] font-medium uppercase tracking-wide text-slate-400">{label}</span>
    </div>
  );
}

export default function Countdown({ delistAt }: { delistAt: string }) {
  const { now } = useAuction();
  const endLabel = new Date(delistAt).toLocaleString('en-US');

  // Before mount, `now` is null so we render placeholder cards identical on
  // the server and first client paint — the live countdown swaps in right
  // after mount, as a normal client-side update (avoids hydration mismatch).
  if (now == null) {
    return (
      <div className="flex gap-1.5">
        <TimeCard value="--" label="Days" />
        <TimeCard value="--" label="Hrs" />
        <TimeCard value="--" label="Min" />
        <TimeCard value="--" label="Sec" />
      </div>
    );
  }

  const remainingMs = new Date(delistAt).getTime() - now.getTime();

  if (remainingMs <= 0) {
    return <span className="text-sm font-semibold text-red-300">Auction ended {endLabel}</span>;
  }

  const { days, hours, minutes, seconds } = splitRemaining(remainingMs);

  return (
    <div>
      <div className="flex gap-1.5">
        <TimeCard value={String(days)} label="Days" />
        <TimeCard value={String(hours).padStart(2, '0')} label="Hrs" />
        <TimeCard value={String(minutes).padStart(2, '0')} label="Min" />
        <TimeCard value={String(seconds).padStart(2, '0')} label="Sec" />
      </div>
      <span className="mt-1.5 block text-[11px] text-slate-400">Ends {endLabel}</span>
    </div>
  );
}
