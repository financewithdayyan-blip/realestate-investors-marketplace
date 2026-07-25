'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  DEAL_TYPE_LABELS,
  PROPERTY_TYPE_LABELS,
  SORT_OPTION_LABELS,
  type DealType,
  type PropertyType,
  type SortOption,
} from '@/lib/types';

const ALL_DEAL_TYPES: DealType[] = ['cash', 'subject_to', 'seller_finance', 'novation'];
const ALL_PROPERTY_TYPES: PropertyType[] = ['single_family', 'multi_family', 'condo', 'townhouse', 'land', 'other'];
const ALL_SORT_OPTIONS: SortOption[] = ['newest', 'most_viewed', 'hottest', 'best_deals'];

export type ListingsFilterValues = {
  property_type: string;
  deal_type: string;
  min_beds: string;
  min_baths: string;
  min_sqft: string;
  min_price: string;
  max_price: string;
  sort: string;
};

const EMPTY_VALUES: ListingsFilterValues = {
  property_type: '',
  deal_type: '',
  min_beds: '',
  min_baths: '',
  min_sqft: '',
  min_price: '',
  max_price: '',
  sort: '',
};

const pillClass = (active: boolean) =>
  `flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
    active
      ? 'border-blue-300 bg-blue-50 text-blue-700'
      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
  }`;

const fieldClass =
  'w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm focus:border-blue-500 focus:outline-none';

function Chevron() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 text-slate-400">
      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
    </svg>
  );
}

function FunnelIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
      <path d="M2.5 3.75A.75.75 0 013.25 3h13.5a.75.75 0 01.6 1.2l-5.1 6.8v4.25a.75.75 0 01-1.117.654l-2.5-1.4a.75.75 0 01-.383-.654v-2.85l-5.1-6.8a.75.75 0 01-.15-.45z" />
    </svg>
  );
}

export default function ListingsFilters({
  initial,
  resultsCount,
}: {
  initial: ListingsFilterValues;
  resultsCount: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [values, setValues] = useState(initial);
  const [openPanel, setOpenPanel] = useState<'price' | 'beds' | 'all' | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextRef = useRef(true);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpenPanel(null);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    // Skip the run that fires on mount — `values` already matches the URL
    // the server rendered from, no need to immediately re-navigate.
    if (skipNextRef.current) {
      skipNextRef.current = false;
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      // Start from whatever's already in the URL (namely `q`, which the
      // header search box owns) so updating a filter here never clobbers it.
      const params = new URLSearchParams(searchParams.toString());
      Object.keys(EMPTY_VALUES).forEach((key) => {
        const val = values[key as keyof ListingsFilterValues];
        if (val) params.set(key, val);
        else params.delete(key);
      });
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  function update(key: keyof ListingsFilterValues, val: string) {
    setValues((prev) => ({ ...prev, [key]: val }));
  }

  const hasFilters = Object.values(values).some(Boolean);
  const hasPrice = !!(values.min_price || values.max_price);
  const hasBedsBaths = !!(values.min_beds || values.min_baths);

  const priceLabel = hasPrice
    ? `$${values.min_price || '0'} – ${values.max_price ? `$${values.max_price}` : 'Any'}`
    : 'Price';
  const bedsBathsLabel = hasBedsBaths
    ? `${values.min_beds || 'Any'} bd, ${values.min_baths || 'Any'} ba`
    : 'Beds / Baths';

  return (
    <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-3">
      <h1 className="font-[family-name:var(--font-serif)] text-xl font-bold text-slate-900">Available deals</h1>

      <div ref={panelRef} className="mt-3 flex flex-wrap items-center gap-2">
        <div className="relative">
          <button type="button" onClick={() => setOpenPanel((p) => (p === 'price' ? null : 'price'))} className={pillClass(hasPrice)}>
            {priceLabel} <Chevron />
          </button>
          {openPanel === 'price' && (
            <div className="absolute left-0 top-full z-20 mt-2 w-56 space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
              <div>
                <label className="block text-xs font-medium text-slate-500">Min price</label>
                <input
                  type="number"
                  min={0}
                  value={values.min_price}
                  onChange={(e) => update('min_price', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">Max price</label>
                <input
                  type="number"
                  min={0}
                  value={values.max_price}
                  onChange={(e) => update('max_price', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
              <button
                type="button"
                onClick={() => setOpenPanel(null)}
                className="w-full rounded-md bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Done
              </button>
            </div>
          )}
        </div>

        <select
          value={values.property_type}
          onChange={(e) => update('property_type', e.target.value)}
          className={pillClass(!!values.property_type)}
        >
          <option value="">Home type</option>
          {ALL_PROPERTY_TYPES.map((pt) => (
            <option key={pt} value={pt}>{PROPERTY_TYPE_LABELS[pt]}</option>
          ))}
        </select>

        <div className="relative">
          <button type="button" onClick={() => setOpenPanel((p) => (p === 'beds' ? null : 'beds'))} className={pillClass(hasBedsBaths)}>
            {bedsBathsLabel} <Chevron />
          </button>
          {openPanel === 'beds' && (
            <div className="absolute left-0 top-full z-20 mt-2 w-56 space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
              <div>
                <label className="block text-xs font-medium text-slate-500">Min beds</label>
                <input
                  type="number"
                  min={0}
                  value={values.min_beds}
                  onChange={(e) => update('min_beds', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">Min baths</label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={values.min_baths}
                  onChange={(e) => update('min_baths', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
              <button
                type="button"
                onClick={() => setOpenPanel(null)}
                className="w-full rounded-md bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Done
              </button>
            </div>
          )}
        </div>

        <select
          value={values.deal_type}
          onChange={(e) => update('deal_type', e.target.value)}
          className={pillClass(!!values.deal_type)}
        >
          <option value="">Deal type</option>
          {ALL_DEAL_TYPES.map((dt) => (
            <option key={dt} value={dt}>{DEAL_TYPE_LABELS[dt]}</option>
          ))}
        </select>

        <button type="button" onClick={() => setOpenPanel('all')} className={pillClass(!!values.min_sqft)}>
          <FunnelIcon /> All filters
        </button>

        {hasFilters && (
          <button
            type="button"
            onClick={() => setValues(EMPTY_VALUES)}
            className="text-sm font-medium text-slate-500 transition hover:text-slate-800"
          >
            Clear
          </button>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-slate-500">{resultsCount} result{resultsCount === 1 ? '' : 's'} found</span>
        <label className="flex items-center gap-1.5 text-slate-500">
          Sort:
          <select
            value={values.sort}
            onChange={(e) => update('sort', e.target.value)}
            className="border-none bg-transparent font-semibold text-blue-600 focus:outline-none"
          >
            <option value="">Newest</option>
            {ALL_SORT_OPTIONS.filter((s) => s !== 'newest').map((s) => (
              <option key={s} value={s}>{SORT_OPTION_LABELS[s]}</option>
            ))}
          </select>
        </label>
      </div>

      {openPanel === 'all' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">All Filters</h2>
              <button type="button" onClick={() => setOpenPanel(null)} className="text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500">Home type</label>
                <select
                  value={values.property_type}
                  onChange={(e) => update('property_type', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                >
                  <option value="">Any</option>
                  {ALL_PROPERTY_TYPES.map((pt) => (
                    <option key={pt} value={pt}>{PROPERTY_TYPE_LABELS[pt]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">Deal type</label>
                <select
                  value={values.deal_type}
                  onChange={(e) => update('deal_type', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                >
                  <option value="">Any</option>
                  {ALL_DEAL_TYPES.map((dt) => (
                    <option key={dt} value={dt}>{DEAL_TYPE_LABELS[dt]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">Min beds</label>
                <input
                  type="number"
                  min={0}
                  value={values.min_beds}
                  onChange={(e) => update('min_beds', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">Min baths</label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={values.min_baths}
                  onChange={(e) => update('min_baths', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">Min sqft</label>
                <input
                  type="number"
                  min={0}
                  value={values.min_sqft}
                  onChange={(e) => update('min_sqft', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
              <div />
              <div>
                <label className="block text-xs font-medium text-slate-500">Min price</label>
                <input
                  type="number"
                  min={0}
                  value={values.min_price}
                  onChange={(e) => update('min_price', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">Max price</label>
                <input
                  type="number"
                  min={0}
                  value={values.max_price}
                  onChange={(e) => update('max_price', e.target.value)}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setValues(EMPTY_VALUES)}
                className="text-sm font-medium text-slate-500 hover:text-slate-800"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setOpenPanel(null)}
                className="rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Show {resultsCount} result{resultsCount === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
