'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { getPhotoUrl } from '@/lib/supabase/storage';
import {
  DEAL_TYPE_LABELS,
  PROPERTY_TYPE_LABELS,
  type ComparableProperty,
  type DealType,
  type Listing,
  type ListingStatus,
  type PropertyType,
} from '@/lib/types';
import ComparablePropertyEditor from './comparable-property-editor';

const ALL_DEAL_TYPES: DealType[] = ['cash', 'subject_to', 'seller_finance', 'novation'];
const ALL_STATUSES: ListingStatus[] = ['active', 'pending', 'sold', 'archived'];
const ALL_PROPERTY_TYPES: PropertyType[] = ['single_family', 'multi_family', 'condo', 'townhouse', 'land', 'other'];

function toLocalDateTimeInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const isEdit = !!listing;

  const [addressLine, setAddressLine] = useState(listing?.address_line ?? '');
  const [city, setCity] = useState(listing?.city ?? '');
  const [state, setState] = useState(listing?.state ?? '');
  const [zip, setZip] = useState(listing?.zip ?? '');
  const [price, setPrice] = useState(listing?.price?.toString() ?? '');
  const [arv, setArv] = useState(listing?.arv?.toString() ?? '');
  const [repairEstimate, setRepairEstimate] = useState(listing?.repair_estimate?.toString() ?? '');
  const [dealTypes, setDealTypes] = useState<DealType[]>(listing?.deal_types ?? []);
  const [description, setDescription] = useState(listing?.description ?? '');
  const [status, setStatus] = useState<ListingStatus>(listing?.status ?? 'active');
  const [propertyType, setPropertyType] = useState<PropertyType | ''>(listing?.property_type ?? '');
  const [delistAt, setDelistAt] = useState(toLocalDateTimeInput(listing?.delist_at));
  const [beds, setBeds] = useState(listing?.beds?.toString() ?? '');
  const [baths, setBaths] = useState(listing?.baths?.toString() ?? '');
  const [sqft, setSqft] = useState(listing?.sqft?.toString() ?? '');
  const [lotSizeAcres, setLotSizeAcres] = useState(listing?.lot_size_acres?.toString() ?? '');
  const [yearBuilt, setYearBuilt] = useState(listing?.year_built?.toString() ?? '');
  const [parkingType, setParkingType] = useState(listing?.parking_type ?? '');
  const [propertyCondition, setPropertyCondition] = useState(listing?.property_condition ?? '');
  const [roofAge, setRoofAge] = useState(listing?.roof_age ?? '');
  const [heatingSystem, setHeatingSystem] = useState(listing?.heating_system ?? '');
  const [heatingAge, setHeatingAge] = useState(listing?.heating_age ?? '');
  const [airConditioning, setAirConditioning] = useState(listing?.air_conditioning ?? '');
  const [foundationType, setFoundationType] = useState(listing?.foundation_type ?? '');
  const [foundationCondition, setFoundationCondition] = useState(listing?.foundation_condition ?? '');
  const [occupancy, setOccupancy] = useState(listing?.occupancy ?? '');
  const [existingPhotos, setExistingPhotos] = useState<string[]>(listing?.photos ?? []);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [comps, setComps] = useState<ComparableProperty[]>(listing?.comps ?? []);
  const [nearbyListings, setNearbyListings] = useState<ComparableProperty[]>(listing?.nearby_listings ?? []);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleDealType(dt: DealType) {
    setDealTypes((prev) => (prev.includes(dt) ? prev.filter((d) => d !== dt) : [...prev, dt]));
  }

  function removeExistingPhoto(path: string) {
    setExistingPhotos((prev) => prev.filter((p) => p !== path));
  }

  // Skips re-geocoding entries that already have coordinates from a previous
  // save — the editor clears lat/lng whenever address/city/state changes, so
  // "already has coordinates" reliably means "location hasn't changed."
  // Sequential, not Promise.all: Nominatim's usage policy caps this at 1
  // request/second, same reason the subject-property geocode doesn't batch.
  async function geocodeIfNeeded(item: ComparableProperty): Promise<ComparableProperty> {
    if (!item.address || !item.city || !item.state) return item;
    if (item.latitude != null && item.longitude != null) return item;
    try {
      const geoRes = await fetch(`/api/geocode?q=${encodeURIComponent(`${item.address}, ${item.city}, ${item.state}`)}`);
      const geo = await geoRes.json();
      return { ...item, latitude: geo.lat ?? null, longitude: geo.lon ?? null };
    } catch {
      return item;
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const supabase = createClient();

    let latitude = listing?.latitude ?? null;
    let longitude = listing?.longitude ?? null;
    try {
      const geoRes = await fetch(`/api/geocode?q=${encodeURIComponent(`${addressLine}, ${city}, ${state} ${zip}`)}`);
      const geo = await geoRes.json();
      if (geo.lat != null && geo.lon != null) {
        latitude = geo.lat;
        longitude = geo.lon;
      }
    } catch {
      // Non-fatal — the listing still saves, it just won't show a map pin.
    }

    const geocodedComps: ComparableProperty[] = [];
    for (const item of comps) geocodedComps.push(await geocodeIfNeeded(item));
    const geocodedNearby: ComparableProperty[] = [];
    for (const item of nearbyListings) geocodedNearby.push(await geocodeIfNeeded(item));

    const payload = {
      address_line: addressLine,
      city,
      state,
      zip: zip || null,
      latitude,
      longitude,
      price: Number(price),
      arv: arv ? Number(arv) : null,
      repair_estimate: repairEstimate ? Number(repairEstimate) : null,
      deal_types: dealTypes,
      description: description || null,
      status,
      property_type: propertyType || null,
      delist_at: delistAt ? new Date(delistAt).toISOString() : null,
      beds: beds ? Number(beds) : null,
      baths: baths ? Number(baths) : null,
      sqft: sqft ? Number(sqft) : null,
      lot_size_acres: lotSizeAcres ? Number(lotSizeAcres) : null,
      year_built: yearBuilt ? Number(yearBuilt) : null,
      parking_type: parkingType || null,
      property_condition: propertyCondition || null,
      roof_age: roofAge || null,
      heating_system: heatingSystem || null,
      heating_age: heatingAge || null,
      air_conditioning: airConditioning || null,
      foundation_type: foundationType || null,
      foundation_condition: foundationCondition || null,
      occupancy: occupancy || null,
      comps: geocodedComps,
      nearby_listings: geocodedNearby,
    };

    try {
      let listingId = listing?.id;

      if (isEdit && listingId) {
        const { error: updateError } = await supabase.from('listings').update(payload).eq('id', listingId);
        if (updateError) throw updateError;
      } else {
        const { data, error: insertError } = await supabase.from('listings').insert(payload).select().single();
        if (insertError) throw insertError;
        listingId = data.id;
      }

      const removedPhotos = (listing?.photos ?? []).filter((p) => !existingPhotos.includes(p));
      if (removedPhotos.length > 0) {
        await supabase.storage.from('listing-photos').remove(removedPhotos);
      }

      const uploadedPaths: string[] = [];
      for (let i = 0; i < newFiles.length; i++) {
        const file = newFiles[i];
        const path = `${listingId}/${Date.now()}-${i}-${file.name}`;
        const { error: uploadError } = await supabase.storage.from('listing-photos').upload(path, file);
        if (uploadError) throw uploadError;
        uploadedPaths.push(path);
      }

      const finalPhotos = [...existingPhotos, ...uploadedPaths];
      const { error: photoUpdateError } = await supabase
        .from('listings')
        .update({ photos: finalPhotos })
        .eq('id', listingId);
      if (photoUpdateError) throw photoUpdateError;

      router.push('/admin/listings');
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : err && typeof err === 'object' && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'Something went wrong.';
      setError(message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-slate-700">Address</label>
          <input
            required
            value={addressLine}
            onChange={(e) => setAddressLine(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">City</label>
          <input
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">State</label>
          <input
            required
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Zip</label>
          <input
            value={zip}
            onChange={(e) => setZip(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ListingStatus)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Property Type</label>
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value as PropertyType | '')}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">Select one</option>
            {ALL_PROPERTY_TYPES.map((pt) => (
              <option key={pt} value={pt}>{PROPERTY_TYPE_LABELS[pt]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Auction ends (delisting)</label>
          <input
            type="datetime-local"
            value={delistAt}
            onChange={(e) => setDelistAt(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-slate-400">Leave blank for no fixed end — bidding stays open while active.</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Asking price ($)</label>
          <input
            required
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">ARV ($)</label>
          <input
            type="number"
            min={0}
            value={arv}
            onChange={(e) => setArv(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Repair estimate ($)</label>
          <input
            type="number"
            min={0}
            value={repairEstimate}
            onChange={(e) => setRepairEstimate(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
        <div>
          <label className="block text-sm font-medium text-slate-700">Beds</label>
          <input
            type="number"
            min={0}
            value={beds}
            onChange={(e) => setBeds(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Baths</label>
          <input
            type="number"
            step="0.5"
            min={0}
            value={baths}
            onChange={(e) => setBaths(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Sq.ft</label>
          <input
            type="number"
            min={0}
            value={sqft}
            onChange={(e) => setSqft(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Lot (acres)</label>
          <input
            type="number"
            step="0.01"
            min={0}
            value={lotSizeAcres}
            onChange={(e) => setLotSizeAcres(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Year built</label>
          <input
            type="number"
            value={yearBuilt}
            onChange={(e) => setYearBuilt(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Deal structures</label>
        <div className="mt-2 flex flex-wrap gap-3">
          {ALL_DEAL_TYPES.map((dt) => (
            <label key={dt} className="flex items-center gap-1.5 text-sm text-slate-700">
              <input type="checkbox" checked={dealTypes.includes(dt)} onChange={() => toggleDealType(dt)} />
              {DEAL_TYPE_LABELS[dt]}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Property condition &amp; systems</label>
        <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs text-slate-500">Property Condition</label>
            <input
              value={propertyCondition}
              onChange={(e) => setPropertyCondition(e.target.value)}
              placeholder="e.g. Light Rehab"
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">Roof Age</label>
            <input
              value={roofAge}
              onChange={(e) => setRoofAge(e.target.value)}
              placeholder="e.g. 4-10 yrs"
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">Heating System</label>
            <input
              value={heatingSystem}
              onChange={(e) => setHeatingSystem(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">Heating Age</label>
            <input
              value={heatingAge}
              onChange={(e) => setHeatingAge(e.target.value)}
              placeholder="e.g. 0-5 yrs"
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">Air Conditioning</label>
            <input
              value={airConditioning}
              onChange={(e) => setAirConditioning(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">Foundation Type</label>
            <input
              value={foundationType}
              onChange={(e) => setFoundationType(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">Foundation Condition</label>
            <input
              value={foundationCondition}
              onChange={(e) => setFoundationCondition(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">Occupancy</label>
            <input
              value={occupancy}
              onChange={(e) => setOccupancy(e.target.value)}
              placeholder="e.g. Owner Occupied"
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">Parking</label>
            <input
              value={parkingType}
              onChange={(e) => setParkingType(e.target.value)}
              placeholder="e.g. Attached Garage"
              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Photos</label>
        {existingPhotos.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {existingPhotos.map((path) => (
              <div key={path} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={getPhotoUrl(path)} alt="" className="h-20 w-20 rounded object-cover" />
                <button
                  type="button"
                  onClick={() => removeExistingPhoto(path)}
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setNewFiles(Array.from(e.target.files ?? []))}
          className="mt-2 text-sm"
        />
      </div>

      <ComparablePropertyEditor
        title="Comparable Sales (MLS)"
        hint="Recently sold properties nearby, pulled from the MLS — shown on the listing page as comps."
        items={comps}
        onChange={setComps}
      />

      <ComparablePropertyEditor
        title="Current Listings Nearby (MLS)"
        hint="Other active MLS listings nearby, for context alongside this deal."
        items={nearbyListings}
        onChange={setNearbyListings}
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create listing'}
      </button>
    </form>
  );
}
