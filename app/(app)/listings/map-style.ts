// Free, no-API-key map tiles/style from OpenFreeMap — no billing account or
// key required, unlike Google Maps. "liberty" is their colorful basemap
// (blue water, green land) vs. the grayscale "positron" style.
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

type StyleLayer = { id: string; type?: string; paint?: Record<string, unknown> };
type StyleJSON = { layers?: StyleLayer[] } & Record<string, unknown>;

// Recolors the stock "liberty" style to be more vivid/saturated — the
// out-of-the-box tones are fairly muted pastels, and the request was for
// something punchier and easier to read at a glance.
export async function loadVividStyle(): Promise<string | StyleJSON> {
  try {
    const res = await fetch(MAP_STYLE_URL);
    const style = (await res.json()) as StyleJSON;

    for (const layer of style.layers ?? []) {
      if (!layer.paint) continue;
      // Each layer's paint properties only apply to its own type (a "line"
      // layer only understands line-color, a "fill" layer only fill-color,
      // etc.) — setting the wrong one throws, so branch on type rather than
      // assuming every matched id is a fill layer (park_outline, for one, is
      // a line layer).
      const colorProp =
        layer.type === 'line'
          ? 'line-color'
          : layer.type === 'fill'
          ? 'fill-color'
          : layer.type === 'background'
          ? 'background-color'
          : null;
      if (!colorProp) continue;

      if (layer.id === 'background') {
        // The base canvas everywhere that isn't water or a specifically
        // colored feature — without this, "land" defaults to a beige/gray
        // tone and only explicit park/forest polygons look green.
        layer.paint[colorProp] = '#C3E8AC';
      } else if (layer.id === 'water') {
        layer.paint[colorProp] = '#2E8EE0';
      } else if (layer.id === 'water-intermittent' || layer.id === 'water_intermittent') {
        layer.paint[colorProp] = '#5AA9E6';
      } else if (layer.id === 'landcover_wood' || layer.id === 'landcover-wood') {
        layer.paint[colorProp] = '#4C9A4A';
      } else if (layer.id === 'landcover_grass' || layer.id === 'landcover-grass' || layer.id === 'landcover-grass-park') {
        layer.paint[colorProp] = '#8FD16B';
      } else if (layer.id === 'park' || layer.id === 'park_outline') {
        layer.paint[colorProp] = '#A7DD7F';
      }
    }

    return style;
  } catch {
    // If the recolor fetch fails for any reason, fall back to the plain
    // hosted style URL rather than showing a broken map.
    return MAP_STYLE_URL;
  }
}
