'use client';

import { useAuction } from './auction-context';

export default function InvestorAddress({
  addressLine,
  city,
  state,
  zip,
}: {
  addressLine: string;
  city: string;
  state: string;
  zip: string | null;
}) {
  const { hasMyBid } = useAuction();

  return (
    <div>
      <h1 className="font-[family-name:var(--font-serif)] text-2xl font-bold text-slate-900">
        {hasMyBid ? addressLine : `${city}, ${state}`}
      </h1>
      <p className="mt-1 text-slate-500">
        {hasMyBid ? (
          <>{city}, {state} {zip}</>
        ) : (
          <>
            {zip}
            <span className="block text-xs text-slate-400">Place a bid to reveal the exact address</span>
          </>
        )}
      </p>
    </div>
  );
}
