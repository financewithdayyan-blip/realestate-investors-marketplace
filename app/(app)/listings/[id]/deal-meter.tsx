type Rating = 'Good Deal' | 'Fair Deal' | 'Poor Deal' | 'Not Enough Data';

const RATING_STYLES: Record<Rating, { color: string; pct: number }> = {
  'Good Deal': { color: 'text-green-700', pct: 88 },
  'Fair Deal': { color: 'text-amber-700', pct: 55 },
  'Poor Deal': { color: 'text-red-700', pct: 20 },
  'Not Enough Data': { color: 'text-slate-500', pct: 50 },
};

function arcPoint(f: number, r: number) {
  const theta = f * Math.PI;
  return { x: 100 - r * Math.cos(theta), y: 100 - r * Math.sin(theta) };
}

function arcPath(r: number) {
  const p0 = arcPoint(0, r);
  const p1 = arcPoint(1, r);
  return `M${p0.x},${p0.y} A${r},${r} 0 0,1 ${p1.x},${p1.y}`;
}

function rateDeal(
  price: number | null,
  arv: number | null,
  repairEstimate: number | null
): { rating: Rating; equityPct: number | null; reason: string } {
  if (!arv) {
    return { rating: 'Not Enough Data', equityPct: null, reason: 'No ARV provided for this listing yet.' };
  }
  if (price == null) {
    return { rating: 'Not Enough Data', equityPct: null, reason: 'No bids yet to evaluate against ARV.' };
  }

  const repairs = repairEstimate ? Number(repairEstimate) : 0;
  const equityPct = ((Number(arv) - price - repairs) / Number(arv)) * 100;

  if (equityPct >= 25) {
    return { rating: 'Good Deal', equityPct, reason: 'Strong spread between all-in cost and ARV.' };
  }
  if (equityPct >= 10) {
    return { rating: 'Fair Deal', equityPct, reason: 'Moderate spread — margin for error is thinner.' };
  }
  return { rating: 'Poor Deal', equityPct, reason: 'Thin or negative spread between all-in cost and ARV.' };
}

export default function DealMeter({
  price,
  arv,
  repairEstimate,
}: {
  price: number | null;
  arv: number | null;
  repairEstimate: number | null;
}) {
  const { rating, equityPct, reason } = rateDeal(price, arv, repairEstimate);
  const style = RATING_STYLES[rating];
  const f = style.pct / 100;
  const needleDeg = f * 180 - 90;
  const marker = arcPoint(f, 80);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((tf) => {
    const major = tf === 0 || tf === 0.5 || tf === 1;
    return { inner: arcPoint(tf, 84), outer: arcPoint(tf, major ? 98 : 92), major };
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold text-slate-900">Deal Meter</h2>
        <span className={`text-sm font-bold ${style.color}`}>{rating}</span>
      </div>

      <div className="mx-auto mt-1 w-full max-w-[260px]">
        <svg viewBox="0 0 200 128" className="w-full overflow-visible">
          <defs>
            <linearGradient id="gaugeGradient" x1="20" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
            <linearGradient id="needleGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <filter id="needleShadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.4" floodColor="#0f172a" floodOpacity="0.35" />
            </filter>
          </defs>

          <path d={arcPath(92)} fill="none" stroke="#f1f5f9" strokeWidth="10" strokeLinecap="round" />
          <path d={arcPath(80)} fill="none" stroke="url(#gaugeGradient)" strokeWidth="16" strokeLinecap="round" />
          <path
            d={arcPath(80)}
            fill="none"
            stroke="#000"
            strokeOpacity="0.08"
            strokeWidth="3"
            style={{ mixBlendMode: 'multiply' }}
          />

          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.inner.x}
              y1={t.inner.y}
              x2={t.outer.x}
              y2={t.outer.y}
              stroke={t.major ? '#64748b' : '#cbd5e1'}
              strokeWidth={t.major ? 2 : 1.5}
              strokeLinecap="round"
            />
          ))}

          <circle cx={marker.x} cy={marker.y} r="5" fill="white" stroke="#0f172a" strokeWidth="2" />

          <g
            filter="url(#needleShadow)"
            style={{
              transform: `rotate(${needleDeg}deg)`,
              transformOrigin: '100px 100px',
              transition: 'transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <polygon points="100,30 95.5,101 104.5,101" fill="url(#needleGradient)" />
            <polygon points="100,30 98,101 100,101" fill="#ffffff" fillOpacity="0.25" />
          </g>

          <circle cx="100" cy="100" r="13" fill="white" stroke="#e2e8f0" strokeWidth="2" />
          <circle cx="100" cy="100" r="7" fill="url(#needleGradient)" />
          <circle cx="97.5" cy="97.5" r="2" fill="#ffffff" fillOpacity="0.6" />
        </svg>
        <div className="mt-0.5 flex justify-between px-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
          <span>Poor</span>
          <span>Fair</span>
          <span>Good</span>
        </div>
      </div>

      <p className="mt-3 text-sm text-slate-600">
        {equityPct !== null && (
          <span className="font-semibold text-slate-900">{Math.round(equityPct)}% </span>
        )}
        {reason}
      </p>
    </div>
  );
}
