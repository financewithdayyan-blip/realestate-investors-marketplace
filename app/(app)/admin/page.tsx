import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getPhotoUrl } from '@/lib/supabase/storage';
import type { Listing, OfferStatus } from '@/lib/types';
import SoldBadge from '../listings/sold-badge';

type RecentOffer = {
  id: string;
  amount: number;
  status: OfferStatus;
  created_at: string;
  listings: { id: string; address_line: string; city: string; state: string } | null;
  profiles: { full_name: string | null } | null;
};

const OFFER_STATUS_STYLES: Record<OfferStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  accepted: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

function compactCurrency(n: number) {
  return new Intl.NumberFormat('en-US', { notation: 'compact', style: 'currency', currency: 'USD', maximumFractionDigits: 1 }).format(n);
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    { count: totalListings },
    { count: activeListings },
    { count: soldListings },
    { count: totalOffers },
    { count: pendingOffers },
    { count: totalInvestors },
    { data: pipelineRows },
    { data: recentOffersData },
    { data: recentListingsData },
  ] = await Promise.all([
    supabase.from('listings').select('*', { count: 'exact', head: true }),
    supabase.from('listings').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('listings').select('*', { count: 'exact', head: true }).eq('status', 'sold'),
    supabase.from('offers').select('*', { count: 'exact', head: true }),
    supabase.from('offers').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'investor'),
    supabase.from('listings').select('price').eq('status', 'active'),
    supabase
      .from('offers')
      .select('id, amount, status, created_at, listings(id, address_line, city, state), profiles(full_name)')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('listings').select('*').order('created_at', { ascending: false }).limit(5),
  ]);

  const pipelineValue = (pipelineRows ?? []).reduce((sum, r) => sum + Number(r.price), 0);
  const recentOffers = (recentOffersData as unknown as RecentOffer[] | null) ?? [];
  const recentListings = (recentListingsData as Listing[] | null) ?? [];

  const stats = [
    { label: 'Active Listings', value: activeListings ?? 0, accent: 'text-blue-700' },
    { label: 'Pending Offers', value: pendingOffers ?? 0, accent: (pendingOffers ?? 0) > 0 ? 'text-amber-600' : 'text-slate-900' },
    { label: 'Pipeline Value', value: compactCurrency(pipelineValue), accent: 'text-green-700' },
    { label: 'Total Investors', value: totalInvestors ?? 0, accent: 'text-slate-900' },
    { label: 'Sold Listings', value: soldListings ?? 0, accent: 'text-slate-900' },
    { label: 'Total Offers', value: totalOffers ?? 0, accent: 'text-slate-900' },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-500">{totalListings ?? 0} listings total, across every status.</p>
        </div>
        <Link href="/admin/listings/new" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          + New Listing
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className={`text-2xl font-bold tabular-nums ${s.accent}`}>{s.value}</div>
            <div className="mt-0.5 text-xs font-medium text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="font-semibold text-slate-900">Recent Offers</h2>
            <Link href="/admin/offers" className="text-xs font-semibold text-blue-600 hover:underline">View all →</Link>
          </div>
          {recentOffers.length === 0 ? (
            <p className="p-5 text-sm text-slate-500">No offers yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentOffers.map((o) => (
                <Link
                  key={o.id}
                  href="/admin/offers"
                  className="flex items-center justify-between gap-3 px-5 py-3 transition hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-900">{o.listings?.address_line ?? 'Listing removed'}</div>
                    <div className="text-xs text-slate-500">{o.profiles?.full_name ?? 'Investor'} · ${Number(o.amount).toLocaleString()}</div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${OFFER_STATUS_STYLES[o.status]}`}>
                    {o.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="font-semibold text-slate-900">Recent Listings</h2>
            <Link href="/admin/listings" className="text-xs font-semibold text-blue-600 hover:underline">View all →</Link>
          </div>
          {recentListings.length === 0 ? (
            <p className="p-5 text-sm text-slate-500">No listings yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentListings.map((l) => (
                <Link
                  key={l.id}
                  href={`/admin/listings/${l.id}/edit`}
                  className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50"
                >
                  <div className="h-10 w-14 shrink-0 overflow-hidden rounded-md bg-slate-100">
                    {l.photos[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={getPhotoUrl(l.photos[0])} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-slate-900">{l.address_line}</div>
                    <div className="text-xs text-slate-500">{l.city}, {l.state} · ${Number(l.price).toLocaleString()}</div>
                  </div>
                  {l.status === 'sold' && <SoldBadge />}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
