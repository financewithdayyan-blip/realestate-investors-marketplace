import { createClient } from '@/lib/supabase/server';
import { FUNDING_TYPE_LABELS, type FundingType, type OfferStatus } from '@/lib/types';
import OfferStatusButtons from './status-buttons';

type OfferRow = {
  id: string;
  amount: number;
  message: string | null;
  status: OfferStatus;
  created_at: string;
  listings: { address_line: string; city: string; state: string } | null;
  profiles: {
    full_name: string | null;
    phone: string | null;
    company_name: string | null;
    funding_type: FundingType | null;
    has_proof_of_funds: boolean;
  } | null;
};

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

      <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Listing</th>
              <th className="px-4 py-3">Investor</th>
              <th className="px-4 py-3">Offer</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((offer) => (
              <tr key={offer.id}>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{offer.listings?.address_line}</div>
                  <div className="text-slate-500">{offer.listings?.city}, {offer.listings?.state}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{offer.profiles?.full_name ?? '—'}</div>
                  <div className="text-slate-500">{offer.profiles?.phone ?? '—'}</div>
                  {offer.profiles?.company_name && (
                    <div className="text-xs text-slate-400">{offer.profiles.company_name}</div>
                  )}
                  <div className="mt-1 flex flex-wrap gap-1">
                    {offer.profiles?.funding_type && (
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {FUNDING_TYPE_LABELS[offer.profiles.funding_type]}
                      </span>
                    )}
                    {offer.profiles?.has_proof_of_funds && (
                      <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">
                        POF ready
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900">${Number(offer.amount).toLocaleString()}</div>
                  {offer.message && <div className="max-w-xs truncate text-slate-500">{offer.message}</div>}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                      offer.status === 'accepted'
                        ? 'bg-green-100 text-green-700'
                        : offer.status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {offer.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <OfferStatusButtons offerId={offer.id} status={offer.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No offers yet.</p>}
      </div>
    </div>
  );
}
