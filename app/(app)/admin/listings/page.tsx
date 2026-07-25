import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import type { Listing } from '@/lib/types';
import DeleteListingButton from './delete-button';
import SoldBadge from '../../listings/sold-badge';

export default async function AdminListingsPage() {
  const supabase = await createClient();
  const { data: listings } = await supabase.from('listings').select('*').order('created_at', { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Listings</h1>
        <Link href="/admin/listings/new" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          + New listing
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(listings as Listing[] | null)?.map((listing) => (
              <tr key={listing.id}>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{listing.address_line}</div>
                  <div className="text-slate-500">{listing.city}, {listing.state}</div>
                </td>
                <td className="px-4 py-3">${Number(listing.price).toLocaleString()}</td>
                <td className="px-4 py-3">
                  {listing.status === 'sold' ? (
                    <SoldBadge />
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">
                      {listing.status}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/listings/${listing.id}/edit`} className="mr-4 text-blue-600 hover:underline">
                    Edit
                  </Link>
                  <DeleteListingButton listingId={listing.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!listings || listings.length === 0) && (
          <p className="p-6 text-center text-sm text-slate-500">No listings yet.</p>
        )}
      </div>
    </div>
  );
}
