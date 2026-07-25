'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuction } from './auction-context';
import BidDisclaimerModal from './bid-disclaimer-modal';
import SoldBadge from '../sold-badge';

const QUICK_INCREMENTS = [500, 1000, 5000];

export default function BidForm({ listingId, isSold }: { listingId: string; isSold: boolean }) {
  const { highestBid, minimumBid, auctionOpen } = useAuction();
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  function bumpAmount(increment: number) {
    const base = amount ? Number(amount) : minimumBid ?? 0;
    setAmount(String(base + increment));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPlaced(false);

    if (minimumBid != null && Number(amount) < minimumBid) {
      setError(`Your bid must be at least $${minimumBid.toLocaleString('en-US')}.`);
      return;
    }

    setShowDisclaimer(true);
  }

  async function confirmBid() {
    setSubmitting(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError('You must be logged in to place a bid.');
      setSubmitting(false);
      setShowDisclaimer(false);
      return;
    }

    const { error: insertError } = await supabase.from('offers').insert({
      listing_id: listingId,
      investor_id: user.id,
      amount: Number(amount),
      message: message || null,
    });

    if (insertError) {
      setError(insertError.message);
      setSubmitting(false);
      setShowDisclaimer(false);
      return;
    }

    setAmount('');
    setMessage('');
    setSubmitting(false);
    setShowDisclaimer(false);
    setPlaced(true);
  }

  if (!auctionOpen) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Bidding</h2>
          {isSold && <SoldBadge />}
        </div>
        <p className="mt-2 text-sm text-slate-500">
          {isSold
            ? 'This property has been sold to the winning bidder.'
            : 'The bidding period has ended — awaiting a decision from the seller.'}
        </p>
        {highestBid != null && (
          <p className="mt-1 text-sm text-slate-600">
            {isSold ? 'Winning bid' : 'Highest bid'}:{' '}
            <span className="font-semibold text-slate-900">${highestBid.toLocaleString('en-US')}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Place a Bid</h2>

        <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-slate-100">
          <div className="bg-slate-50 px-3 py-2.5">
            <div className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
              {highestBid != null ? 'Highest Bid' : 'No Bids Yet'}
            </div>
            <div className="mt-0.5 text-base font-bold tabular-nums text-slate-900">
              {highestBid != null ? `$${highestBid.toLocaleString('en-US')}` : 'Be the first'}
            </div>
          </div>
          <div className="bg-slate-50 px-3 py-2.5">
            <div className="text-[10px] font-medium uppercase tracking-wide text-slate-400">Minimum Bid</div>
            <div className="mt-0.5 text-base font-bold tabular-nums text-blue-700">
              {minimumBid != null ? `$${minimumBid.toLocaleString('en-US')}` : '—'}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700">Your bid</label>
          <div className="relative mt-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
              $
            </span>
            <input
              type="number"
              required
              min={minimumBid ?? 0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={minimumBid != null ? minimumBid.toLocaleString('en-US') : '0'}
              className="w-full rounded-md border border-slate-300 py-2 pl-7 pr-3 text-sm font-semibold tabular-nums focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {minimumBid != null && (
              <button
                type="button"
                onClick={() => setAmount(String(minimumBid))}
                className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                Min ${minimumBid.toLocaleString('en-US')}
              </button>
            )}
            {QUICK_INCREMENTS.map((inc) => (
              <button
                key={inc}
                type="button"
                onClick={() => bumpAmount(inc)}
                className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                +${inc.toLocaleString('en-US')}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700">Message (optional)</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {placed && !error && <p className="mt-3 text-sm text-green-600">Bid placed!</p>}

        <button
          type="submit"
          disabled={submitting}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
            <path d="M10 2a1 1 0 01.894.553l1.382 2.764 3.05.443a1 1 0 01.554 1.706l-2.207 2.152.521 3.037a1 1 0 01-1.451 1.054L10 12.347l-2.723 1.362a1 1 0 01-1.451-1.054l.52-3.037L4.14 7.466a1 1 0 01.554-1.706l3.05-.443L9.106 2.553A1 1 0 0110 2z" />
          </svg>
          Place Bid
        </button>
      </form>

      {showDisclaimer && (
        <BidDisclaimerModal
          amount={Number(amount)}
          submitting={submitting}
          onCancel={() => setShowDisclaimer(false)}
          onConfirm={confirmBid}
        />
      )}
    </>
  );
}
