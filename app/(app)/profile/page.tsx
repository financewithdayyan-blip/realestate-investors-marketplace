import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getProfile, getUser } from '@/lib/supabase/dal';
import { createClient } from '@/lib/supabase/server';
import { getAvatarUrl, getPhotoUrl } from '@/lib/supabase/storage';
import type { Offer } from '@/lib/types';
import FavoriteButton from '../listings/favorite-button';
import SoldBadge from '../listings/sold-badge';
import ProfileForm from './profile-form';
import PasswordForm from './password-form';
import ProfileTabs from './profile-tabs';

type MyBidRow = Offer & {
  listings: { id: string; address_line: string; city: string; state: string; status: string } | null;
};

type FavoriteRow = {
  id: string;
  listings: { id: string; city: string; state: string; zip: string | null; status: string; photos: string[] } | null;
};

export default async function ProfilePage() {
  const profile = await getProfile();
  const user = await getUser();
  if (!profile || !user) redirect('/login');

  const isInvestor = profile.role !== 'admin';
  const supabase = await createClient();

  const [{ data: myOffers }, { data: myFavorites }] = await Promise.all([
    supabase
      .from('offers')
      .select(
        'id, amount, status, created_at, message, listing_id, investor_id, updated_at, listings(id, address_line, city, state, status)'
      )
      .eq('investor_id', profile.id)
      .order('created_at', { ascending: false }),
    isInvestor
      ? supabase
          .from('favorites')
          .select('id, listings(id, city, state, zip, status, photos)')
          .eq('investor_id', profile.id)
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: null }),
  ]);

  const myBids = (myOffers as unknown as MyBidRow[] | null) ?? [];
  const myFavoriteListings = (myFavorites as unknown as FavoriteRow[] | null) ?? [];

  const infoContent = (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <ProfileForm profile={profile} />
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">Change Password</h2>
        <div className="mt-4">
          <PasswordForm />
        </div>
      </div>
    </div>
  );

  const favoritesContent = (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {myFavoriteListings.length === 0 ? (
        <p className="text-sm text-slate-500">
          You haven&apos;t saved any listings yet. Look for the heart icon while browsing.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myFavoriteListings.map((fav) =>
            fav.listings ? (
              <div key={fav.id} className="group relative overflow-hidden rounded-xl border border-slate-200">
                <Link href={`/listings/${fav.listings.id}`}>
                  <div className="relative aspect-[4/3] bg-slate-100">
                    {fav.listings.photos[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={getPhotoUrl(fav.listings.photos[0])}
                        alt={`${fav.listings.city}, ${fav.listings.state}`}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">No photo yet</div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <div className="text-sm font-medium text-slate-900">{fav.listings.city}, {fav.listings.state}</div>
                    <div className="text-xs text-slate-400">{fav.listings.zip}</div>
                  </div>
                </Link>
                {fav.listings.status === 'sold' && (
                  <div className="absolute left-2 top-2">
                    <SoldBadge />
                  </div>
                )}
                <div className="absolute right-2 top-2">
                  <FavoriteButton listingId={fav.listings.id} initialFavorited size="sm" />
                </div>
              </div>
            ) : null
          )}
        </div>
      )}
    </div>
  );

  const bidsContent = (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {myBids.length === 0 ? (
        <p className="text-sm text-slate-500">You haven&apos;t placed any bids yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="pb-2 pr-4 font-medium">Listing</th>
                <th className="pb-2 pr-4 font-medium">Bid</th>
                <th className="pb-2 pr-4 font-medium">Status</th>
                <th className="pb-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myBids.map((bid) => (
                <tr key={bid.id}>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      {bid.listings ? (
                        <Link href={`/listings/${bid.listings.id}`} className="font-medium text-blue-600 hover:underline">
                          {bid.listings.address_line}
                        </Link>
                      ) : (
                        <span className="text-slate-400">Listing removed</span>
                      )}
                      {bid.listings?.status === 'sold' && <SoldBadge />}
                    </div>
                    {bid.listings && (
                      <div className="text-xs text-slate-400">{bid.listings.city}, {bid.listings.state}</div>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 font-semibold text-slate-900">
                    ${Number(bid.amount).toLocaleString('en-US')}
                  </td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                        bid.status === 'accepted'
                          ? 'bg-green-100 text-green-700'
                          : bid.status === 'rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {bid.status}
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-500">{new Date(bid.created_at).toLocaleDateString('en-US')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-serif)] text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your account details and see your bidding activity.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={getAvatarUrl(profile.avatar_url)}
              alt={profile.full_name ?? 'Profile photo'}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 text-xl font-bold text-slate-500">
              {(profile.full_name ?? user.email ?? '?').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-semibold text-slate-900">{profile.full_name ?? 'Unnamed user'}</p>
            <p className="text-sm text-slate-500">{user.email}</p>
            <span className="mt-1 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold capitalize text-blue-700">
              {profile.role}
            </span>
          </div>
        </div>
      </div>

      <ProfileTabs
        showInvestorTabs={isInvestor}
        infoContent={infoContent}
        favoritesContent={favoritesContent}
        bidsContent={bidsContent}
      />
    </div>
  );
}
