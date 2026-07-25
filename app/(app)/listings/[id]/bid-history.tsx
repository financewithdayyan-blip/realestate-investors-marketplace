'use client';

import { useAuction } from './auction-context';

export default function BidHistory() {
  const { bids } = useAuction();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">Bidding History</h2>

      {bids.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No bids yet. Be the first to make an offer.</p>
      ) : (
        <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
          {bids.map((bid) => (
            <div
              key={bid.id}
              className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-slate-900">{bid.investor_name}</div>
                <div className="mt-0.5 text-xs text-slate-400">{new Date(bid.created_at).toLocaleString('en-US')}</div>
              </div>
              <div className="whitespace-nowrap text-sm font-bold text-slate-900">${Number(bid.amount).toLocaleString('en-US')}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
