'use client';

import { useEffect, useRef, useState } from 'react';
import { MapLibreMap, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { BidSummary, Listing } from '@/lib/types';
import { fuzzedLngLat } from './geo';
import { loadVividStyle } from './map-style';

// MapLibre normally loads its tile-parsing worker via a Blob that dynamically
// imports a bundler-hashed URL — Turbopack's dev server doesn't resolve that
// correctly (fails with a module-MIME-type error), leaving the map rendering
// only its background color with no tiles. Pointing it at a plain static copy
// in /public sidesteps that entirely.
setWorkerUrl('/maplibre-gl/maplibre-gl-worker.mjs');

export default function ListingsMap({
  listings,
  hoveredId,
  onMarkerClick,
  isAdmin,
  bidSummaries,
}: {
  listings: Listing[];
  hoveredId: string | null;
  onMarkerClick: (id: string) => void;
  isAdmin: boolean;
  bidSummaries: Record<string, BidSummary>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Record<string, { marker: Marker; inner: HTMLDivElement }>>({});
  const onMarkerClickRef = useRef(onMarkerClick);
  onMarkerClickRef.current = onMarkerClick;
  // The map now loads asynchronously (style is fetched and recolored before
  // the map is constructed), so the marker effect below can no longer assume
  // mapRef.current is set on its first run — this flips once it actually is,
  // re-triggering that effect so markers get placed once the map is ready.
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let cancelled = false;

    loadVividStyle().then((style) => {
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = new MapLibreMap({
        container: containerRef.current,
        // The fetched-and-recolored style JSON has the same shape MapLibre
        // would normally fetch itself from a URL — the local StyleJSON type
        // above only models the parts this file touches, so it doesn't
        // structurally match the library's full StyleSpecification type.
        style: style as ConstructorParameters<typeof MapLibreMap>[0]['style'],
        center: [-98.5795, 39.8283],
        zoom: 3.5,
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
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    Object.values(markersRef.current).forEach(({ marker }) => marker.remove());
    markersRef.current = {};

    const withCoords = listings.filter((l) => l.latitude != null && l.longitude != null);
    if (withCoords.length === 0) return;

    withCoords.forEach((listing) => {
      // Outer element is owned by maplibre for positioning — don't touch its
      // transform. The inner element is free for our own hover styling.
      const outer = document.createElement('div');
      const inner = document.createElement('div');
      const isSold = listing.status === 'sold';
      inner.className = `flex items-center justify-center rounded-full text-white text-xs font-bold px-2.5 py-1.5 shadow-md border-2 border-white cursor-pointer transition-transform ${
        isSold ? 'bg-slate-500' : 'bg-blue-600'
      }`;
      inner.dataset.sold = isSold ? 'true' : 'false';
      inner.style.transform = 'scale(1)';
      const referencePrice = isAdmin ? Number(listing.price) : bidSummaries[listing.id]?.current_bid ?? null;
      inner.textContent = referencePrice != null ? `$${Math.round(referencePrice / 1000)}k` : 'New';
      outer.appendChild(inner);

      inner.addEventListener('click', () => onMarkerClickRef.current(listing.id));

      const [lng, lat] = isAdmin
        ? [listing.longitude!, listing.latitude!]
        : fuzzedLngLat(listing.id, listing.latitude!, listing.longitude!);
      const marker = new Marker({ element: outer }).setLngLat([lng, lat]).addTo(map);

      markersRef.current[listing.id] = { marker, inner };
    });
    // Deliberately does not fit/fly the camera to the listings — the map
    // stays fixed on the whole US so it doesn't jump around as filters
    // change; only the pins and the list beside it update.
  }, [listings, isAdmin, bidSummaries, mapReady]);

  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, { inner }]) => {
      const isHovered = id === hoveredId;
      const isSold = inner.dataset.sold === 'true';
      inner.style.transform = isHovered ? 'scale(1.25)' : 'scale(1)';
      inner.style.zIndex = isHovered ? '10' : '1';
      inner.classList.toggle('bg-amber-500', isHovered);
      inner.classList.toggle('bg-blue-600', !isHovered && !isSold);
      inner.classList.toggle('bg-slate-500', !isHovered && isSold);
    });
  }, [hoveredId]);

  return <div ref={containerRef} className="h-full w-full" />;
}
