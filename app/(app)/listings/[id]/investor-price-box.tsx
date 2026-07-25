'use client';

import Countdown from './countdown';
import { useAuction } from './auction-context';
import SoldBadge from '../sold-badge';

export default function InvestorPriceBox({
  delistAt,
  isSold,
}: {
  delistAt: string | null;
  isSold: boolean;
}) {
  const { highestBid, bids } = useAuction();

  return (
    <div className="bg-[#081120] px-5 py-4">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {isSold ? 'Sold' : highestBid != null ? 'Current Bid' : 'Bidding'}
        </div>
        {isSold && <SoldBadge />}
      </div>

      <div className="mt-1 flex items-end justify-between gap-2">
        <div className="text-3xl font-bold tabular-nums text-white">
          {highestBid != null ? `$${highestBid.toLocaleString('en-US')}` : 'No bids yet'}
        </div>
        {highestBid != null && (
          <div className="mb-1 flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-blue-200">
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
              <path d="M10 2a1 1 0 01.894.553l1.382 2.764 3.05.443a1 1 0 01.554 1.706l-2.207 2.152.521 3.037a1 1 0 01-1.451 1.054L10 12.347l-2.723 1.362a1 1 0 01-1.451-1.054l.52-3.037L4.14 7.466a1 1 0 01.554-1.706l3.05-.443L9.106 2.553A1 1 0 0110 2z" />
            </svg>
            {bids.length} bid{bids.length === 1 ? '' : 's'}
          </div>
        )}
      </div>

      <div className="mt-3 border-t border-white/10 pt-3 text-xs font-medium text-slate-300">
        {isSold ? (
          'Bidding closed'
        ) : delistAt ? (
          <Countdown delistAt={delistAt} />
        ) : (
          'No fixed auction end'
        )}
      </div>
    </div>
  );
}
