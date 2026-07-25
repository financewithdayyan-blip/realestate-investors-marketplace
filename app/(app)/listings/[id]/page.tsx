import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/supabase/dal';
import { getPhotoUrl } from '@/lib/supabase/storage';
import { DEAL_TYPE_LABELS, type Bid, type Listing } from '@/lib/types';
import { AuctionProvider } from './auction-context';
import BidForm from './bid-form';
import BidHistory from './bid-history';
import ComparableSales from './comparable-sales';
import CompsMap from './comps-map';
import Countdown from './countdown';
import CurrentListings from './current-listings';
import DealMeter from './deal-meter';
import DealMeterLive from './deal-meter-live';
import InvestorAddress from './investor-address';
import InvestorPriceBox from './investor-price-box';
import FavoriteButton from '../favorite-button';
import SoldBadge from '../sold-badge';

const CONDITION_FIELDS: { key: keyof Listing; label: string }[] = [
  { key: 'property_condition', label: 'Property Condition' },
  { key: 'roof_age', label: 'Roof Age' },
  { key: 'heating_system', label: 'Heating System' },
  { key: 'heating_age', label: 'Heating Age' },
  { key: 'air_conditioning', label: 'Air Conditioning' },
  { key: 'foundation_type', label: 'Foundation Type' },
  { key: 'foundation_condition', label: 'Foundation Condition' },
  { key: 'occupancy', label: 'Occupancy' },
];

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const profile = await getProfile();
  const isAdmin = profile?.role === 'admin';

  const { data: listing } = await supabase.from('listings').select('*').eq('id', id).single();
  if (!listing) notFound();

  // Don't count the owner's own visits toward the listing's view count.
  if (!isAdmin) {
    await supabase.rpc('increment_listing_view', { p_listing_id: id });
  }
  const { data: favoriteCountData } = await supabase.rpc('get_favorite_count', { p_listing_id: id });
  const favoriteCount = favoriteCountData ?? 0;

  const { data: bidData } = await supabase.rpc('get_bid_history', { p_listing_id: id });
  const bids = (bidData as Bid[] | null) ?? [];
  const highestBid = bids.length > 0 ? Number(bids[0].amount) : null;

  const { data: minBidData } = await supabase.rpc('compute_minimum_bid', { p_listing_id: id });
  const initialMinimumBid = minBidData != null ? Number(minBidData) : null;

  const l = listing as Listing;

  const { data: compsData } = await supabase
    .from('listings')
    .select('*')
    .eq('status', 'sold')
    .eq('city', l.city)
    .eq('state', l.state)
    .neq('id', l.id)
    .order('updated_at', { ascending: false })
    .limit(4);
  const comps = (compsData as Listing[] | null) ?? [];

  const { data: nearbyData } = await supabase
    .from('listings')
    .select('*')
    .eq('status', 'active')
    .eq('city', l.city)
    .eq('state', l.state)
    .neq('id', l.id)
    .order('created_at', { ascending: false })
    .limit(4);
  const nearbyListings = (nearbyData as Listing[] | null) ?? [];

  const referencePrice = isAdmin ? Number(l.price) : highestBid;
  const grossMargin = l.arv && referencePrice != null ? Number(l.arv) - referencePrice : null;
  const marginPct = l.arv && referencePrice != null ? Math.round((1 - referencePrice / Number(l.arv)) * 100) : null;
  const conditionEntries = CONDITION_FIELDS.filter((f) => l[f.key]);
  const hasMyBid = !isAdmin && !!profile && bids.some((b) => b.investor_id === profile.id);
  const revealAddress = isAdmin || hasMyBid;
  const isSold = l.status === 'sold';
  const displayViewCount = l.view_count + (isAdmin ? 0 : 1);

  let isFavorited = false;
  if (!isAdmin && profile) {
    const { data: favorite } = await supabase
      .from('favorites')
      .select('id')
      .eq('listing_id', id)
      .eq('investor_id', profile.id)
      .maybeSingle();
    isFavorited = !!favorite;
  }

  return (
    <AuctionProvider
      listingId={l.id}
      initialBids={bids}
      initialMinimumBid={initialMinimumBid}
      delistAt={l.delist_at}
      statusActive={l.status === 'active'}
      myInvestorId={isAdmin ? null : profile?.id ?? null}
    >
      <div>
        <Link href="/listings" className="text-sm font-medium text-slate-500 transition hover:text-slate-800">
          ← Back to listings
        </Link>

        <div className="mt-4 grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="relative grid grid-cols-2 gap-2 overflow-hidden rounded-2xl">
              {isSold && (
                <div className="absolute left-3 top-3 z-[1]">
                  <SoldBadge className="px-4 py-1.5 text-sm" />
                </div>
              )}
              {l.photos.length > 0 ? (
                l.photos.map((path, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={path}
                    src={getPhotoUrl(path)}
                    alt={`${revealAddress ? l.address_line : `${l.city}, ${l.state}`} photo ${i + 1}`}
                    className={`w-full object-cover ${i === 0 ? 'col-span-2 h-96' : 'h-56'}`}
                  />
                ))
              ) : (
                <div className="col-span-2 flex h-96 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  No photos yet
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
              {isAdmin ? (
                <div>
                  <h1 className="font-[family-name:var(--font-serif)] text-2xl font-bold text-slate-900">
                    {l.address_line}
                  </h1>
                  <p className="mt-1 text-slate-500">{l.city}, {l.state} {l.zip}</p>
                </div>
              ) : (
                <InvestorAddress addressLine={l.address_line} city={l.city} state={l.state} zip={l.zip} />
              )}
              <div className="flex items-center gap-2">
                {marginPct !== null && (
                  <span className="rounded-lg bg-green-100 px-3 py-1.5 text-sm font-bold text-green-700">
                    {marginPct}% below ARV
                  </span>
                )}
                {!isAdmin && <FavoriteButton listingId={l.id} initialFavorited={isFavorited} />}
              </div>
            </div>

            <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
              <span>👁 {displayViewCount.toLocaleString('en-US')} view{displayViewCount === 1 ? '' : 's'}</span>
              <span>❤️ {favoriteCount.toLocaleString('en-US')} favorite{favoriteCount === 1 ? '' : 's'}</span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-5 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm text-slate-600">
              {l.beds != null && <span>🛏 <strong className="text-slate-900">{l.beds}</strong> Beds</span>}
              {l.baths != null && <span>🛁 <strong className="text-slate-900">{l.baths}</strong> Baths</span>}
              {l.sqft != null && <span>📐 <strong className="text-slate-900">{Number(l.sqft).toLocaleString()}</strong> sq.ft</span>}
              {l.year_built != null && <span>🏗 Built <strong className="text-slate-900">{l.year_built}</strong></span>}
              {l.lot_size_acres != null && <span>🗺 <strong className="text-slate-900">{l.lot_size_acres}</strong> acres</span>}
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {l.deal_types.map((dt) => (
                <span key={dt} className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  {DEAL_TYPE_LABELS[dt]}
                </span>
              ))}
            </div>

            {l.description && (
              <div className="mt-6">
                <h2 className="font-semibold text-slate-900">Overview</h2>
                <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-700">{l.description}</p>
              </div>
            )}

            {conditionEntries.length > 0 && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="font-semibold text-slate-900">Property Condition &amp; Systems</h2>
                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
                  {conditionEntries.map((f) => (
                    <div key={f.key}>
                      <dt className="text-xs uppercase tracking-wide text-slate-400">{f.label}</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-slate-900">{String(l[f.key])}</dd>
                    </div>
                  ))}
                  {l.parking_type && (
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-slate-400">Parking</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-slate-900">{l.parking_type}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              {isAdmin ? (
                <div className="bg-[#081120] px-5 py-4">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-400">Asking Price</div>
                    {isSold && <SoldBadge />}
                  </div>
                  <div className="mt-1 text-2xl font-bold text-white">${Number(l.price).toLocaleString()}</div>
                  <div className="mt-2 text-xs font-medium text-slate-300">
                    {isSold ? (
                      'Sold — bidding closed'
                    ) : l.delist_at ? (
                      <Countdown delistAt={l.delist_at} />
                    ) : (
                      'No fixed auction end'
                    )}
                  </div>
                </div>
              ) : (
                <InvestorPriceBox delistAt={l.delist_at} isSold={isSold} />
              )}
              <div className="grid grid-cols-2 gap-px bg-slate-100">
                {l.arv != null && (
                  <div className="bg-white px-4 py-3">
                    <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">ARV</div>
                    <div className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                      ${Number(l.arv).toLocaleString()}
                    </div>
                  </div>
                )}
                {l.repair_estimate != null && (
                  <div className="bg-white px-4 py-3">
                    <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Repairs Est.</div>
                    <div className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                      ${Number(l.repair_estimate).toLocaleString()}
                    </div>
                  </div>
                )}
                {grossMargin != null && (
                  <div className="col-span-2 bg-white px-4 py-3">
                    <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Gross Margin</div>
                    <div className="mt-0.5 flex items-baseline gap-1.5">
                      <span className="text-lg font-bold tabular-nums text-green-700">
                        ${grossMargin.toLocaleString()}
                      </span>
                      {marginPct !== null && (
                        <span className="rounded bg-green-100 px-1.5 py-0.5 text-[11px] font-bold text-green-700">
                          {marginPct}%
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <BidForm listingId={l.id} isSold={isSold} />

            {isAdmin ? (
              <DealMeter price={Number(l.price)} arv={l.arv} repairEstimate={l.repair_estimate} />
            ) : (
              <DealMeterLive arv={l.arv} repairEstimate={l.repair_estimate} />
            )}

            <BidHistory />
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <ComparableSales sales={comps} />
          <CurrentListings listings={nearbyListings} />
          <CompsMap
            subject={{ id: l.id, lat: l.latitude, lng: l.longitude, price: referencePrice ?? Number(l.price) }}
            comps={comps}
            currentListings={nearbyListings}
            isAdmin={isAdmin}
          />
        </div>
      </div>
    </AuctionProvider>
  );
}
