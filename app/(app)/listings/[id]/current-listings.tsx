import type { ComparableProperty } from '@/lib/types';

export default function CurrentListings({ listings }: { listings: ComparableProperty[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">Current Listings Nearby</h2>
      {listings.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No nearby listings added for this listing yet.</p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {listings.map((s, i) => (
            <div key={i} className="overflow-hidden rounded-lg border border-slate-200">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                {s.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.photo_url} alt={`${s.city}, ${s.state}`} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">No photo</div>
                )}
                <span className="absolute left-2 top-2 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                  For Sale
                </span>
              </div>
              <div className="p-2.5">
                <div className="text-sm font-bold text-slate-900">${Number(s.price).toLocaleString()}</div>
                <div className="mt-0.5 truncate text-xs text-slate-500">{s.address}</div>
                <div className="truncate text-xs text-slate-400">{s.city}, {s.state}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
