import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/supabase/dal';
import type { BidSummary, FavoriteCount, Listing, SortOption } from '@/lib/types';
import ListingsBrowser from './listings-browser';

function marginPercent(referencePrice: number | null, arv: number | null) {
  if (referencePrice == null || !arv || arv <= 0) return null;
  return Math.round((1 - referencePrice / Number(arv)) * 100);
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    property_type?: string;
    deal_type?: string;
    min_beds?: string;
    min_baths?: string;
    min_sqft?: string;
    min_price?: string;
    max_price?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const profile = await getProfile();
  const isAdmin = profile?.role === 'admin';
  const sort: SortOption = (params.sort as SortOption) || 'newest';

  // "status" is a Postgres enum declared as (active, pending, sold, archived),
  // so ordering by it ascending naturally puts active listings before sold
  // ones — sold listings stay visible, just pushed below the active ones,
  // instead of disappearing from the browse grid entirely. The chosen sort
  // is then applied within each of those two groups (see below), so sold
  // listings still always trail the active ones regardless of sort.
  let query = supabase
    .from('listings')
    .select('*')
    .in('status', ['active', 'sold'])
    .order('status', { ascending: true })
    .order('created_at', { ascending: false });

  if (params.q) {
    // Strip characters that have special meaning in PostgREST's .or() filter
    // syntax so a stray comma/parenthesis in the search box can't break it.
    const q = params.q.replace(/[,()]/g, '').trim();
    if (q) query = query.or(`city.ilike.%${q}%,state.ilike.%${q}%`);
  }
  if (params.property_type) query = query.eq('property_type', params.property_type);
  if (params.deal_type) query = query.contains('deal_types', [params.deal_type]);
  if (params.min_beds) query = query.gte('beds', Number(params.min_beds));
  if (params.min_baths) query = query.gte('baths', Number(params.min_baths));
  if (params.min_sqft) query = query.gte('sqft', Number(params.min_sqft));
  if (params.min_price) query = query.gte('price', Number(params.min_price));
  if (params.max_price) query = query.lte('price', Number(params.max_price));

  const [{ data: listings }, { data: summaries }, { data: favCounts }, { data: favorites }] = await Promise.all([
    query,
    supabase.rpc('get_bid_summaries'),
    supabase.rpc('get_favorite_counts'),
    isAdmin || !profile
      ? Promise.resolve({ data: null })
      : supabase.from('favorites').select('listing_id').eq('investor_id', profile.id),
  ]);
  const bidSummaries: Record<string, BidSummary> = {};
  for (const s of (summaries as BidSummary[] | null) ?? []) {
    bidSummaries[s.listing_id] = s;
  }
  const favoriteCounts: Record<string, number> = {};
  for (const f of (favCounts as FavoriteCount[] | null) ?? []) {
    favoriteCounts[f.listing_id] = f.favorite_count;
  }
  const favoritedIds = (favorites as { listing_id: string }[] | null)?.map((f) => f.listing_id) ?? [];

  const allRows = (listings as Listing[] | null) ?? [];

  function sortGroup(group: Listing[]): Listing[] {
    const sorted = [...group];
    if (sort === 'most_viewed') {
      sorted.sort((a, b) => b.view_count - a.view_count);
    } else if (sort === 'hottest') {
      sorted.sort((a, b) => {
        const aBids = bidSummaries[a.id]?.bid_count ?? 0;
        const bBids = bidSummaries[b.id]?.bid_count ?? 0;
        if (bBids !== aBids) return bBids - aBids;
        if (b.view_count !== a.view_count) return b.view_count - a.view_count;
        return (favoriteCounts[b.id] ?? 0) - (favoriteCounts[a.id] ?? 0);
      });
    } else if (sort === 'best_deals') {
      sorted.sort((a, b) => {
        const aPrice = isAdmin ? Number(a.price) : bidSummaries[a.id]?.current_bid ?? null;
        const bPrice = isAdmin ? Number(b.price) : bidSummaries[b.id]?.current_bid ?? null;
        const aMargin = marginPercent(aPrice, a.arv);
        const bMargin = marginPercent(bPrice, b.arv);
        if (aMargin == null && bMargin == null) return 0;
        if (aMargin == null) return 1;
        if (bMargin == null) return -1;
        return bMargin - aMargin;
      });
    }
    // "newest" is already how the query ordered each group — nothing to do.
    return sorted;
  }

  const activeRows = sortGroup(allRows.filter((l) => l.status !== 'sold'));
  const soldRows = sortGroup(allRows.filter((l) => l.status === 'sold'));
  const rows = [...activeRows, ...soldRows];

  return (
    <ListingsBrowser
      listings={rows}
      isAdmin={isAdmin}
      bidSummaries={bidSummaries}
      favoriteCounts={favoriteCounts}
      favoritedIds={favoritedIds}
      filterInitial={{
        property_type: params.property_type ?? '',
        deal_type: params.deal_type ?? '',
        min_beds: params.min_beds ?? '',
        min_baths: params.min_baths ?? '',
        min_sqft: params.min_sqft ?? '',
        min_price: params.min_price ?? '',
        max_price: params.max_price ?? '',
        sort: params.sort ?? '',
      }}
    />
  );
}
