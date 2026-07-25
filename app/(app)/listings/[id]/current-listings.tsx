import Link from 'next/link';
import { getPhotoUrl } from '@/lib/supabase/storage';
import type { Listing } from '@/lib/types';

export default function CurrentListings({ listings }: { listings: Listing[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">Current Listings Nearby</h2>
      {listings.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No other active listings in this area right now.</p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {listings.map((s) => (
            <Link
              key={s.id}
              href={`/listings/${s.id}`}
              className="group block overflow-hidden rounded-lg border border-slate-200 transition hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                {s.photos[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getPhotoUrl(s.photos[0])}
                    alt={`${s.city}, ${s.state}`}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">No photo</div>
                )}
                <span className="absolute left-2 top-2 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                  For Sale
                </span>
              </div>
              <div className="p-2.5">
                <div className="text-sm font-bold text-slate-900">${Number(s.price).toLocaleString()}</div>
                <div className="mt-0.5 truncate text-xs text-slate-500">{s.city}, {s.state} {s.zip}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
