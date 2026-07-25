'use client';

import { useState } from 'react';

export default function BidDisclaimerModal({
  amount,
  submitting,
  onCancel,
  onConfirm,
}: {
  amount: number;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">Before you place this bid</h2>
        <p className="mt-1 text-sm font-semibold text-slate-700">Your bid: ${amount.toLocaleString('en-US')}</p>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          Bids placed here are binding, not just an expression of interest. If this bid ends up winning, you&apos;re
          committing to go through with purchasing the property — not simply making an offer you can walk away from.
          You&apos;ll be required to submit an Earnest Money Deposit (EMD) within the number of days negotiated for
          this deal. If you fail to submit the EMD, or otherwise back out after winning, Bluebird Disposition may
          pursue legal action against you to recover any resulting damages or costs, and reserves the right to award
          the property to the next-highest bidder instead, without further notice to you.
        </p>

        <label className="mt-4 flex items-start gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5"
          />
          I have read and agree to these terms.
        </label>

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="flex-1 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!agreed || submitting}
            className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Placing bid…' : 'Agree & place bid'}
          </button>
        </div>
      </div>
    </div>
  );
}
