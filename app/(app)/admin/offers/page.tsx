import { createClient } from '@/lib/supabase/server';
import AdminOffersTable, { type RawOfferRow } from './admin-offers-table';

export default async function AdminOffersPage() {
  const supabase = await createClient();
  const { data: offers } = await supabase
    .from('offers')
    .select(
      'id, listing_id, amount, message, status, created_at, listings(address_line, city, state, price, arv, repair_estimate), ' +
        'profiles(full_name, phone, company_name, funding_type, has_proof_of_funds)'
    )
    .order('created_at', { ascending: false });

  const rows = (offers as unknown as RawOfferRow[] | null) ?? [];

  // The previous bid on a listing (for "does this bid make sense" context)
  // is just the prior element once each listing's offers are sorted
  // chronologically — bids are enforced to only ever increase, so no need to
  // compare amounts, only order by time.
  const byListing = new Map<string, RawOfferRow[]>();
  for (const o of rows) {
    const arr = byListing.get(o.listing_id) ?? [];
    arr.push(o);
    byListing.set(o.listing_id, arr);
  }
  const previousBidById = new Map<string, number | null>();
  for (const group of byListing.values()) {
    const sorted = [...group].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    sorted.forEach((o, i) => {
      previousBidById.set(o.id, i > 0 ? Number(sorted[i - 1].amount) : null);
    });
  }

  const rowsWithContext = rows.map((o) => ({ ...o, previousBid: previousBidById.get(o.id) ?? null }));

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Offers</h1>
      <div className="mt-6">
        <AdminOffersTable offers={rowsWithContext} />
      </div>
    </div>
  );
}
