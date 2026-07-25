'use client';

import { useState } from 'react';
import type { BidSummary, Listing } from '@/lib/types';
import { type ListingsFilterValues } from './listings-filters';
import ListingsSplitView from './listings-split-view';

export default function ListingsBrowser({
  listings,
  isAdmin,
  bidSummaries,
  favoriteCounts,
  favoritedIds,
  filterInitial,
}: {
  listings: Listing[];
  isAdmin: boolean;
  bidSummaries: Record<string, BidSummary>;
  favoriteCounts: Record<string, number>;
  favoritedIds: string[];
  filterInitial: ListingsFilterValues;
}) {
  const [viewMode, setViewMode] = useState<'split' | 'list'>('split');

  return (
    <div className="-mx-3 -my-8 h-[calc(100%+4rem)] lg:-mx-6">
      <ListingsSplitView
        listings={listings}
        isAdmin={isAdmin}
        bidSummaries={bidSummaries}
        favoriteCounts={favoriteCounts}
        favoritedIds={favoritedIds}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filterInitial={filterInitial}
      />
    </div>
  );
}
