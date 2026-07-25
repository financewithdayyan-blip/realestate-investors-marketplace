import { NextResponse } from 'next/server';

// Server-side proxy to Nominatim (OpenStreetMap's free geocoder) — done here
// rather than client-side because Nominatim's usage policy requires a
// descriptive User-Agent on automated requests, which browsers won't let
// client-side fetch() override.
// https://operations.osmfoundation.org/policies/nominatim/
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');

  if (!q) {
    return NextResponse.json({ error: 'Missing q parameter' }, { status: 400 });
  }

  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;

  const res = await fetch(url, {
    headers: {
      'User-Agent': 'BluebirdDisposition/1.0 (internal admin listing tool)',
    },
  });

  if (!res.ok) {
    return NextResponse.json({ lat: null, lon: null });
  }

  const results = (await res.json()) as { lat: string; lon: string }[];

  if (!Array.isArray(results) || results.length === 0) {
    return NextResponse.json({ lat: null, lon: null });
  }

  return NextResponse.json({ lat: Number(results[0].lat), lon: Number(results[0].lon) });
}
