import { createClient } from '@/lib/supabase/server';
import AdminOffersTable, { type OfferRow } from './admin-offers-table';

export default async function AdminOffersPage() {
  const supabase = await createClient();
  const { data: offers } = await supabase
    .from('offers')
    .select(
      'id, amount, message, status, created_at, listings(address_line, city, state), ' +
        'profiles(full_name, phone, company_name, funding_type, has_proof_of_funds)'
    )
    .order('created_at', { ascending: false });

  const rows = (offers as unknown as OfferRow[] | null) ?? [];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Offers</h1>
      <div className="mt-6">
        <AdminOffersTable offers={rows} />
      </div>
    </div>
  );
}
