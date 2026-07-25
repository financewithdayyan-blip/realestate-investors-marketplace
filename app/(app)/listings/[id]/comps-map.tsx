'use client';

import { useEffect, useRef, useState } from 'react';
import { LngLatBounds, MapLibreMap, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { ComparableProperty } from '@/lib/types';
import { fuzzedLngLat } from '../geo';
import { loadVividStyle } from '../map-style';

setWorkerUrl('/maplibre-gl/maplibre-gl-worker.mjs');

type Point = { key: string; lng: number; lat: number; price: number; kind: 'subject' | 'comp' | 'listing' };

const MARKER_STYLES: Record<Point['kind'], string> = {
  subject: 'bg-blue-600',
  comp: 'bg-amber-500',
  listing: 'bg-red-600',
};

export default function CompsMap({
  subject,
  comps,
  currentListings,
  isAdmin,
}: {
  subject: { id: string; lat: number | null; lng: number | null; price: number };
  comps: ComparableProperty[];
  currentListings: ComparableProperty[];
  isAdmin: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // The subject property's exact location is hidden from investors until
  // they've bid (fuzzed) — comps/nearby listings are already-public MLS
  // records of other properties, so they're always shown at their real spot.
  const points: Point[] = [];
  if (subject.lat != null && subject.lng != null) {
    const [lng, lat] = isAdmin ? [subject.lng, subject.lat] : fuzzedLngLat(subject.id, subject.lat, subject.lng);
    points.push({ key: 'subject', lng, lat, price: subject.price, kind: 'subject' });
  }
  comps.forEach((c, i) => {
    if (c.latitude == null || c.longitude == null) return;
    points.push({ key: `comp-${i}`, lng: c.longitude, lat: c.latitude, price: Number(c.price), kind: 'comp' });
  });
  currentListings.forEach((l, i) => {
    if (l.latitude == null || l.longitude == null) return;
    points.push({ key: `listing-${i}`, lng: l.longitude, lat: l.latitude, price: Number(l.price), kind: 'listing' });
  });

  useEffect(() => {
    if (!containerRef.current || mapRef.current || points.length === 0) return;
    let cancelled = false;

    loadVividStyle().then((style) => {
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = new MapLibreMap({
        container: containerRef.current,
        style: style as ConstructorParameters<typeof MapLibreMap>[0]['style'],
        center: [points[0].lng, points[0].lat],
        zoom: 12,
      });
      map.addControl(new NavigationControl(), 'top-right');
      map.on('error', (e) => {
        // eslint-disable-next-line no-console
        console.error('MapLibre error:', e.error);
      });
      mapRef.current = map;
      setMapReady(true);
    });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || points.length === 0) return;

    points.forEach((p) => {
      const el = document.createElement('div');
      el.className = `flex items-center justify-center rounded-full text-white text-[11px] font-bold px-2 py-1 shadow-md border-2 border-white ${MARKER_STYLES[p.kind]}`;
      el.textContent = p.kind === 'subject' ? 'Subject' : `$${Math.round(p.price / 1000)}k`;
      new Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map);
    });

    if (points.length > 1) {
      const bounds = points.reduce(
        (b, p) => b.extend([p.lng, p.lat]),
        new LngLatBounds([points[0].lng, points[0].lat], [points[0].lng, points[0].lat])
      );
      map.fitBounds(bounds, { padding: 60, maxZoom: 14 });
    }
    // Points are recomputed fresh each render from stable props (subject/comps/
    // currentListings), so re-run whenever mapReady flips or that data changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, subject, comps, currentListings]);

  if (points.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-900">Nearby Map</h2>
        <p className="mt-3 text-sm text-slate-500">Location data isn&apos;t available for this area yet.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">Nearby Map</h2>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Comps</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Listings</span>
        </div>
      </div>
      <div className="relative mt-4 h-80 w-full overflow-hidden rounded-lg border border-slate-200">
        <div ref={containerRef} className="h-full w-full" />
      </div>
    </div>
  );
}
