import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import type { BidSummary, FavoriteCount, Listing } from '@/lib/types';
import AdminListingsTable from './admin-listings-table';

export default async function AdminListingsPage() {
  const supabase = await createClient();
  const [{ data: listings }, { data: bidSummaryData }, { data: favoriteCountData }] = await Promise.all([
    supabase.from('listings').select('*').order('created_at', { ascending: false }),
    supabase.rpc('get_bid_summaries'),
    supabase.rpc('get_favorite_counts'),
  ]);

  const bidSummaries = Object.fromEntries(
    ((bidSummaryData as BidSummary[] | null) ?? []).map((s) => [s.listing_id, s])
  );
  const favoriteCounts = Object.fromEntries(
    ((favoriteCountData as FavoriteCount[] | null) ?? []).map((f) => [f.listing_id, f.favorite_count])
  );

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Listings</h1>
        <Link href="/admin/listings/new" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          + New listing
        </Link>
      </div>

      <div className="mt-6">
        <AdminListingsTable listings={(listings as Listing[] | null) ?? []} bidSummaries={bidSummaries} favoriteCounts={favoriteCounts} />
      </div>
    </div>
  );
}
