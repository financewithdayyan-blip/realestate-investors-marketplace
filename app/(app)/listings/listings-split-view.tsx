'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { getPhotoUrl } from '@/lib/supabase/storage';
import { DEAL_TYPE_LABELS, type BidSummary, type Listing, type ListingStatus } from '@/lib/types';
import FavoriteButton from './favorite-button';
import ListingsFilters, { type ListingsFilterValues } from './listings-filters';
import ListingsMap from './listings-map';
import SoldBadge from './sold-badge';

const STATUS_STYLES: Record<ListingStatus, string> = {
  active: 'bg-blue-600',
  pending: 'bg-amber-500',
  sold: 'bg-slate-500',
  archived: 'bg-slate-400',
};

const STATUS_LABELS: Record<ListingStatus, string> = {
  active: 'For Sale',
  pending: 'Pending',
  sold: 'Sold',
  archived: 'Archived',
};

function marginPercent(referencePrice: number | null, arv: number | null) {
  if (referencePrice == null || !arv || arv <= 0) return null;
  return Math.round((1 - referencePrice / Number(arv)) * 100);
}

export default function ListingsSplitView({
  listings,
  isAdmin,
  bidSummaries,
  favoriteCounts,
  favoritedIds,
  viewMode,
  onViewModeChange,
  filterInitial,
}: {
  listings: Listing[];
  isAdmin: boolean;
  bidSummaries: Record<string, BidSummary>;
  favoriteCounts: Record<string, number>;
  favoritedIds: string[];
  viewMode: 'split' | 'list';
  onViewModeChange: (mode: 'split' | 'list') => void;
  filterInitial: ListingsFilterValues;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const favoritedSet = useMemo(() => new Set(favoritedIds), [favoritedIds]);
  const showMap = viewMode === 'split';

  function handleMarkerClick(id: string) {
    setHoveredId(id);
    cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const viewToggle = (
    <div className="absolute left-3 top-3 z-20 flex gap-0.5 rounded-full border border-slate-200 bg-white p-1 shadow-md">
      <button
        type="button"
        onClick={() => onViewModeChange('split')}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
          showMap ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
        }`}
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 4L3 5.5v11L7 15m0-11l6 2m-6-2v11m6-9l4-1.5v11L13 15m0-11v11m0 0l-6-2" />
        </svg>
        Map + Listings
      </button>
      <button
        type="button"
        onClick={() => onViewModeChange('list')}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
          !showMap ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
        }`}
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4">
          <path strokeLinecap="round" d="M4 5h12M4 10h12M4 15h12" />
        </svg>
        Listings Only
      </button>
    </div>
  );

  return (
    <div className={`grid h-full grid-cols-1 gap-6 ${showMap ? 'lg:grid-cols-2' : ''}`}>
        <div className="relative order-2 flex h-full min-h-0 flex-col lg:order-1">
          {!showMap && viewToggle}
          <ListingsFilters
            initial={filterInitial}
            resultsCount={listings.length}
          />
          <div className="min-h-0 flex-1 overflow-y-auto pr-1 pt-4">
          <div className={`grid gap-2.5 ${showMap ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'}`}>
          {listings.map((listing) => {
            const summary = bidSummaries[listing.id];
            const referencePrice = isAdmin ? Number(listing.price) : summary?.current_bid ?? null;
            const margin = marginPercent(referencePrice, listing.arv);
            const isHovered = hoveredId === listing.id;
            const isSold = listing.status === 'sold';
            return (
              <div
                key={listing.id}
                ref={(el) => {
                  cardRefs.current[listing.id] = el;
                }}
                onMouseEnter={() => setHoveredId(listing.id)}
                onMouseLeave={() => setHoveredId((h) => (h === listing.id ? null : h))}
              >
                <Link
                  href={`/listings/${listing.id}`}
                  className={`group block overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-lg ${
                    isHovered ? 'border-blue-400 ring-2 ring-blue-100' : 'border-slate-200'
                  } ${isSold ? 'opacity-70' : ''}`}
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                    {listing.photos[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={getPhotoUrl(listing.photos[0])}
                        alt={isAdmin ? listing.address_line : `${listing.city}, ${listing.state}`}
                        className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
                          isSold ? 'grayscale' : ''
                        }`}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">No photo yet</div>
                    )}
                    <div className="absolute left-2 top-2 flex gap-1">
                      {isSold ? (
                        <SoldBadge />
                      ) : (
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm ${STATUS_STYLES[listing.status]}`}>
                          {STATUS_LABELS[listing.status]}
                        </span>
                      )}
                      {margin !== null && (
                        <span className="rounded bg-green-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                          {margin}%
                        </span>
                      )}
                    </div>
                    {!isAdmin && (
                      <div className="absolute right-2 top-2">
                        <FavoriteButton
                          listingId={listing.id}
                          initialFavorited={favoritedSet.has(listing.id)}
                          size="sm"
                        />
                      </div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <div className="flex flex-wrap items-baseline gap-1">
                      {referencePrice != null ? (
                        <span className="text-sm font-bold text-slate-900">${referencePrice.toLocaleString('en-US')}</span>
                      ) : (
                        <span className="text-sm font-bold text-slate-400">No bids yet</span>
                      )}
                      {listing.arv && (
                        <span className="truncate text-[11px] text-slate-400">ARV ${Number(listing.arv).toLocaleString('en-US')}</span>
                      )}
                    </div>
                    {!isAdmin && (
                      <div className="text-[10px] text-slate-400">
                        {isSold
                          ? 'Sold'
                          : summary?.bid_count
                          ? `${summary.bid_count} bid${summary.bid_count === 1 ? '' : 's'}`
                          : 'Be the first to bid'}
                      </div>
                    )}
                    <div className="mt-1 truncate text-[11px] font-medium text-slate-600">{listing.city}, {listing.state} {listing.zip}</div>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                      <span>👁 {listing.view_count}</span>
                      <span>❤️ {favoriteCounts[listing.id] ?? 0}</span>
                    </div>

                    {(listing.beds || listing.baths || listing.sqft) && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-1.5 text-[10px] text-slate-500">
                        {listing.beds != null && <span>🛏 {listing.beds}bd</span>}
                        {listing.baths != null && <span>🛁 {listing.baths}ba</span>}
                        {listing.sqft != null && <span>📐 {Number(listing.sqft).toLocaleString('en-US')}sf</span>}
                      </div>
                    )}

                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {listing.deal_types.map((dt) => (
                        <span key={dt} className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                          {DEAL_TYPE_LABELS[dt]}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        {listings.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center">
            <span className="text-3xl">🏚️</span>
            <p className="mt-3 font-medium text-slate-600">No listings match your filters yet.</p>
            <p className="mt-1 text-sm text-slate-400">Check back soon, or try widening your search.</p>
          </div>
        )}
        </div>
      </div>

        {showMap && (
          <div className="relative order-1 h-full overflow-hidden rounded-2xl border border-slate-200 lg:order-2">
            {viewToggle}
            <ListingsMap
              listings={listings}
              hoveredId={hoveredId}
              onMarkerClick={handleMarkerClick}
              isAdmin={isAdmin}
              bidSummaries={bidSummaries}
            />
          </div>
        )}
      </div>
  );
}
