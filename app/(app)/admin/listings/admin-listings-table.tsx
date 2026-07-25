'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { getPhotoUrl } from '@/lib/supabase/storage';
import type { BidSummary, Listing, ListingStatus } from '@/lib/types';
import DeleteListingButton from './delete-button';
import SoldBadge from '../../listings/sold-badge';

type SortKey = 'newest' | 'price_high' | 'price_low' | 'most_bids';

const STATUS_TABS: { key: ListingStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'pending', label: 'Pending' },
  { key: 'sold', label: 'Sold' },
  { key: 'archived', label: 'Archived' },
];

const STATUS_PILL: Record<ListingStatus, string> = {
  active: 'bg-blue-100 text-blue-700',
  pending: 'bg-amber-100 text-amber-700',
  sold: 'bg-slate-200 text-slate-700',
  archived: 'bg-slate-100 text-slate-500',
};

export default function AdminListingsTable({
  listings,
  bidSummaries,
  favoriteCounts,
}: {
  listings: Listing[];
  bidSummaries: Record<string, BidSummary>;
  favoriteCounts: Record<string, number>;
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ListingStatus | 'all'>('all');
  const [sort, setSort] = useState<SortKey>('newest');

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: listings.length };
    for (const l of listings) c[l.status] = (c[l.status] ?? 0) + 1;
    return c;
  }, [listings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = listings.filter((l) => {
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.address_line.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.state.toLowerCase().includes(q) ||
        (l.zip ?? '').toLowerCase().includes(q)
      );
    });

    rows = [...rows].sort((a, b) => {
      if (sort === 'price_high') return Number(b.price) - Number(a.price);
      if (sort === 'price_low') return Number(a.price) - Number(b.price);
      if (sort === 'most_bids') return (bidSummaries[b.id]?.bid_count ?? 0) - (bidSummaries[a.id]?.bid_count ?? 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return rows;
  }, [listings, query, statusFilter, sort, bidSummaries]);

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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search address, city, state, zip…"
            className="w-full rounded-md border border-slate-300 py-2 pl-8 pr-3 text-sm focus:border-blue-500 focus:outline-none"
          />
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
            <circle cx="9" cy="9" r="6" />
            <path d="M17 17l-3.5-3.5" strokeLinecap="round" />
          </svg>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          Sort:
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-md border border-slate-300 px-2 py-1.5 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="price_high">Price: High to Low</option>
            <option value="price_low">Price: Low to High</option>
            <option value="most_bids">Most Bids</option>
          </select>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Property</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Bids</th>
              <th className="px-4 py-3">Views</th>
              <th className="px-4 py-3">Favorites</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((listing) => {
              const summary = bidSummaries[listing.id];
              return (
                <tr key={listing.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-14 shrink-0 overflow-hidden rounded-md bg-slate-100">
                        {listing.photos[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={getPhotoUrl(listing.photos[0])} alt="" className="h-full w-full object-cover" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-medium text-slate-900">{listing.address_line}</div>
                        <div className="text-slate-500">{listing.city}, {listing.state} {listing.zip}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">${Number(listing.price).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    {listing.status === 'sold' ? (
                      <SoldBadge />
                    ) : (
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_PILL[listing.status]}`}>
                        {listing.status}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {summary?.bid_count ? (
                      <span>
                        {summary.bid_count} · <span className="font-medium text-slate-900">${Number(summary.current_bid).toLocaleString()}</span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{listing.view_count}</td>
                  <td className="px-4 py-3 text-slate-600">{favoriteCounts[listing.id] ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/listings/${listing.id}`} className="mr-4 text-slate-600 hover:underline">
                      Preview
                    </Link>
                    <Link href={`/admin/listings/${listing.id}/edit`} className="mr-4 text-blue-600 hover:underline">
                      Edit
                    </Link>
                    <DeleteListingButton listingId={listing.id} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-6 text-center text-sm text-slate-500">
            {listings.length === 0 ? 'No listings yet.' : 'No listings match your search/filter.'}
          </p>
        )}
      </div>
    </div>
  );
}
