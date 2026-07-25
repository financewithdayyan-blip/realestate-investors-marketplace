'use client';

import { useMemo, useState } from 'react';
import { rateDeal, type DealRating } from '@/lib/deal-rating';
import { FUNDING_TYPE_LABELS, type FundingType, type OfferStatus } from '@/lib/types';
import OfferStatusButtons from './status-buttons';

export type RawOfferRow = {
  id: string;
  listing_id: string;
  amount: number;
  message: string | null;
  status: OfferStatus;
  created_at: string;
  listings: { address_line: string; city: string; state: string; price: number; arv: number | null; repair_estimate: number | null } | null;
  profiles: {
    full_name: string | null;
    phone: string | null;
    company_name: string | null;
    funding_type: FundingType | null;
    has_proof_of_funds: boolean;
  } | null;
};

export type OfferRow = RawOfferRow & { previousBid: number | null };

const RATING_PILL_STYLES: Record<DealRating, string> = {
  'Good Deal': 'bg-green-100 text-green-700',
  'Fair Deal': 'bg-amber-100 text-amber-700',
  'Poor Deal': 'bg-red-100 text-red-700',
  'Not Enough Data': 'bg-slate-100 text-slate-500',
};

const STATUS_TABS: { key: OfferStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'rejected', label: 'Rejected' },
];

export default function AdminOffersTable({ offers }: { offers: OfferRow[] }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OfferStatus | 'all'>('all');

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: offers.length };
    for (const o of offers) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [offers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return offers.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (o.listings?.address_line ?? '').toLowerCase().includes(q) ||
        (o.listings?.city ?? '').toLowerCase().includes(q) ||
        (o.profiles?.full_name ?? '').toLowerCase().includes(q) ||
        (o.profiles?.company_name ?? '').toLowerCase().includes(q)
      );
    });
  }, [offers, query, statusFilter]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
              statusFilter === tab.key ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">
              {counts[tab.key] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 w-full max-w-xs">
        <div className="relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search listing or investor…"
            className="w-full rounded-md border border-slate-300 py-2 pl-8 pr-3 text-sm focus:border-blue-500 focus:outline-none"
          />
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
            <circle cx="9" cy="9" r="6" />
            <path d="M17 17l-3.5-3.5" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Listing</th>
              <th className="px-4 py-3">Investor</th>
              <th className="px-4 py-3">Offer</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((offer) => (
              <tr key={offer.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{offer.listings?.address_line}</div>
                  <div className="text-slate-500">{offer.listings?.city}, {offer.listings?.state}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{offer.profiles?.full_name ?? '—'}</div>
                  <div className="text-slate-500">{offer.profiles?.phone ?? '—'}</div>
                  {offer.profiles?.company_name && (
                    <div className="text-xs text-slate-400">{offer.profiles.company_name}</div>
                  )}
                  <div className="mt-1 flex flex-wrap gap-1">
                    {offer.profiles?.funding_type && (
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {FUNDING_TYPE_LABELS[offer.profiles.funding_type]}
                      </span>
                    )}
                    {offer.profiles?.has_proof_of_funds && (
                      <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">
                        POF ready
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900">${Number(offer.amount).toLocaleString()}</div>
                  <div className="mt-0.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] text-slate-500">
                    {offer.listings?.price != null && <span>Asking ${Number(offer.listings.price).toLocaleString()}</span>}
                    <span>{offer.previousBid != null ? `Prev bid $${offer.previousBid.toLocaleString()}` : 'First bid'}</span>
                  </div>
                  {(() => {
                    const { rating } = rateDeal(Number(offer.amount), offer.listings?.arv ?? null, offer.listings?.repair_estimate ?? null);
                    return (
                      <span className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-bold ${RATING_PILL_STYLES[rating]}`}>
                        {rating}
                      </span>
                    );
                  })()}
                  {offer.message && <div className="mt-1 max-w-xs truncate text-slate-500">{offer.message}</div>}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                      offer.status === 'accepted'
                        ? 'bg-green-100 text-green-700'
                        : offer.status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {offer.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <OfferStatusButtons offerId={offer.id} status={offer.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-6 text-center text-sm text-slate-500">
            {offers.length === 0 ? 'No offers yet.' : 'No offers match your search/filter.'}
          </p>
        )}
      </div>
    </div>
  );
}
