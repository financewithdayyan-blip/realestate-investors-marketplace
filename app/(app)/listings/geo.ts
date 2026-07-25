// Investors never see a listing's exact coordinates — a precise pin would let
// someone look up the parcel and approach the owner directly, cutting the
// deal (and commission) out entirely. Offsets a small, fixed distance in a
// direction derived from the listing id, so the pin lands in the right
// neighborhood but never points at the actual parcel, and stays put across
// reloads instead of jumping around.
export function fuzzedLngLat(id: string, lat: number, lng: number): [number, number] {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  hash = Math.abs(hash);
  const angle = (hash % 360) * (Math.PI / 180);
  const distanceMiles = 0.15 + ((hash >> 8) % 100 / 100) * 0.25; // ~0.15–0.4 miles off

  const latOffset = (distanceMiles / 69) * Math.cos(angle);
  const lngOffset = (distanceMiles / (69 * Math.cos((lat * Math.PI) / 180))) * Math.sin(angle);

  return [lng + lngOffset, lat + latOffset];
}
