'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Bid } from '@/lib/types';

type AuctionContextValue = {
  bids: Bid[];
  highestBid: number | null;
  // Lowest amount that would currently be accepted as a new bid — the
  // asking price itself if there are no bids yet, otherwise the highest bid
  // plus 0.5% of the asking price. Server-enforced (see migration 0012), this
  // is just kept in sync for display/client-side validation.
  minimumBid: number | null;
  // null until the client has mounted — consumers must render a static,
  // time-independent fallback while this is null so the first client render
  // matches the server-rendered HTML exactly (avoids hydration mismatches).
  now: Date | null;
  auctionOpen: boolean;
  // Whether the current investor has a bid on this listing — the exact
  // street address is only revealed to investors once this is true.
  hasMyBid: boolean;
};

const AuctionContext = createContext<AuctionContextValue>({
  bids: [],
  highestBid: null,
  minimumBid: null,
  now: null,
  auctionOpen: true,
  hasMyBid: false,
});

export function AuctionProvider({
  listingId,
  initialBids,
  initialMinimumBid,
  delistAt,
  statusActive,
  myInvestorId,
  children,
}: {
  listingId: string;
  initialBids: Bid[];
  initialMinimumBid: number | null;
  delistAt: string | null;
  statusActive: boolean;
  myInvestorId: string | null;
  children: ReactNode;
}) {
  const [bids, setBids] = useState<Bid[]>(initialBids);
  const [minimumBid, setMinimumBid] = useState<number | null>(initialMinimumBid);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const supabase = createClient();

    async function refresh() {
      const [{ data: bidData }, { data: minData }] = await Promise.all([
        supabase.rpc('get_bid_history', { p_listing_id: listingId }),
        supabase.rpc('compute_minimum_bid', { p_listing_id: listingId }),
      ]);
      if (bidData) setBids(bidData as Bid[]);
      if (minData != null) setMinimumBid(Number(minData));
    }

    const channel = supabase
      .channel(`offers-${listingId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'offers', filter: `listing_id=eq.${listingId}` },
        () => {
          refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [listingId]);

  useEffect(() => {
    setNow(new Date());
    if (!delistAt || !statusActive) return;
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, [delistAt, statusActive]);

  const highestBid = bids.length > 0 ? Number(bids[0].amount) : null;
  const auctionOpen = !statusActive ? false : !delistAt || now == null ? true : new Date(delistAt) > now;
  const hasMyBid = myInvestorId != null && bids.some((b) => b.investor_id === myInvestorId);

  return (
    <AuctionContext.Provider value={{ bids, highestBid, minimumBid, now, auctionOpen, hasMyBid }}>
      {children}
    </AuctionContext.Provider>
  );
}

export function useAuction() {
  return useContext(AuctionContext);
}
