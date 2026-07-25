'use client';

import type { ComparableProperty } from '@/lib/types';

const EMPTY: ComparableProperty = {
  address: '',
  city: '',
  state: '',
  price: 0,
  sqft: null,
  beds: null,
  baths: null,
  photo_url: null,
  latitude: null,
  longitude: null,
};

const inputClass = 'rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none';

export default function ComparablePropertyEditor({
  title,
  hint,
  items,
  onChange,
}: {
  title: string;
  hint?: string;
  items: ComparableProperty[];
  onChange: (items: ComparableProperty[]) => void;
}) {
  function update(i: number, patch: Partial<ComparableProperty>) {
    onChange(items.map((item, idx) => (idx === i ? { ...item, ...patch } : item)));
  }

  // Editing the address/city/state invalidates any cached lat/lng from a
  // previous save, so it gets re-geocoded on next submit instead of silently
  // keeping a pin at the old location.
  function updateLocation(i: number, patch: Partial<ComparableProperty>) {
    update(i, { ...patch, latitude: null, longitude: null });
  }

  function add() {
    onChange([...items, { ...EMPTY }]);
  }

  function remove(i: number) {
    onChange(items.filter((_, idx) => idx !== i));
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700">{title}</label>
        <button type="button" onClick={add} className="text-xs font-semibold text-blue-600 hover:underline">
          + Add
        </button>
      </div>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}

      <div className="mt-2 space-y-3">
        {items.map((item, i) => (
          <div key={i} className="rounded-md border border-slate-200 p-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <input
                placeholder="Address"
                value={item.address}
                onChange={(e) => updateLocation(i, { address: e.target.value })}
                className={`col-span-2 ${inputClass}`}
              />
              <input
                placeholder="City"
                value={item.city}
                onChange={(e) => updateLocation(i, { city: e.target.value })}
                className={inputClass}
              />
              <input
                placeholder="State"
                value={item.state}
                onChange={(e) => updateLocation(i, { state: e.target.value })}
                className={inputClass}
              />
              <input
                type="number"
                min={0}
                placeholder="Price ($)"
                value={item.price || ''}
                onChange={(e) => update(i, { price: Number(e.target.value) })}
                className={inputClass}
              />
              <input
                type="number"
                min={0}
                placeholder="Sq.ft"
                value={item.sqft ?? ''}
                onChange={(e) => update(i, { sqft: e.target.value ? Number(e.target.value) : null })}
                className={inputClass}
              />
              <input
                type="number"
                min={0}
                placeholder="Beds"
                value={item.beds ?? ''}
                onChange={(e) => update(i, { beds: e.target.value ? Number(e.target.value) : null })}
                className={inputClass}
              />
              <input
                type="number"
                min={0}
                step="0.5"
                placeholder="Baths"
                value={item.baths ?? ''}
                onChange={(e) => update(i, { baths: e.target.value ? Number(e.target.value) : null })}
                className={inputClass}
              />
              <input
                placeholder="Photo URL (optional, e.g. from MLS)"
                value={item.photo_url ?? ''}
                onChange={(e) => update(i, { photo_url: e.target.value || null })}
                className={`col-span-2 sm:col-span-4 ${inputClass}`}
              />
            </div>
            <button type="button" onClick={() => remove(i)} className="mt-2 text-xs font-medium text-red-600 hover:underline">
              Remove
            </button>
          </div>
        ))}
        {items.length === 0 && <p className="text-xs text-slate-400">None added yet.</p>}
      </div>
    </div>
  );
}
