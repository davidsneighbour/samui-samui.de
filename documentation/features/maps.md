# Interactive maps

Interactive maps use a local mapcn-style React component layer on top of MapLibre GL JS 6, with OpenFreeMap as the initial MapLibre-compatible style and vector tile provider. MapLibre is loaded from npm as an ESM package, not from a CDN, and MapLibre CSS is imported through the local mapcn component module graph.

MapLibre is the renderer. OpenFreeMap supplies the initial hosted style document, tiles, sprites, glyphs, fonts, and related map assets from `https://tiles.openfreemap.org`. This does not use Google Maps, Mapbox, a Mapbox token, or an application API key, but it does still send normal connection metadata such as the visitor IP address to OpenFreeMap infrastructure when a map component loads.

The mapcn-style primitive lives at `src/components/ui/map.tsx`. It exposes `MapCanvas`, `MapMarker`, `MarkerContent`, `MarkerPopup`, and `MapControls` wrappers for MapLibre. The contact-page implementation lives at `src/components/features/contact/ContactMap.tsx` and is hydrated from `/kontakt/` with `client:visible`, so it is displayed inline below the contact form rather than opened from a button.

When the map island unmounts (for example on a view-transition navigation away from `/kontakt/`), `MapCanvas` calls `map.remove()`, which already removes every control. `MapControls` therefore removes its control only while `map.hasControl(control)` is true; a second `removeControl` throws inside MapLibre. `src/test/map-navigation.spec.ts` checks that leaving `/kontakt/` logs no such error ([#1870](https://github.com/davidsneighbour/samui-samui.de/issues/1870)).

Import MapLibre through a namespace import (`import * as MapLibreGL from 'maplibre-gl'`) plus type-only named imports. MapLibre 6 no longer exposes the old default export shape used by earlier versions. The component also imports `maplibre-gl/dist/maplibre-gl-worker.mjs?url` and passes it to `MapLibreGL.setWorkerUrl()` so Vite serves a real module-worker asset instead of relying on MapLibre's default `import.meta.url` worker lookup inside an optimized dependency.

## Map label language

All interactive maps show German place names. The hosted OpenFreeMap "liberty" style labels features with English names (`name_en`) and adds the native script for non-Latin names. After every style load (`style.load`, which also fires after the theme switch calls `setStyle()`), `MapCanvas` calls `localiseMapLabels()` from `src/components/ui/map-language.ts`. It replaces the `text-field` of every symbol layer that shows a name with `["coalesce", ["get", "name:de"], ["get", "name_de"], ["get", "name:latin"], ["get", "name"]]`: the German name from the OpenMapTiles data, then the Latin-script name, then the local name. Layers that show other values, such as road numbers, keep their expression. This needs no extra request; it only uses fields that are already in the vector tiles.

Map coordinates in data files are stored as named `latitude` and `longitude` fields, but MapLibre calls must always receive coordinates in `[longitude, latitude]` order.

Example:

```tsx
---
import ContactMap from '@components/features/contact/ContactMap';
import { getMapPointBySlug } from '@data/map-points';
---

<ContactMap point={getMapPointBySlug('dnb-hq')} client:visible />
```

Keep reusable map configuration in `src/config/maps.ts`. Keep reusable locations in `src/data/map-points.json`; do not scatter coordinate literals through page templates. Each point must have:

```ts
export interface MapPoint {
  slug: string;
  latitude: number;
  longitude: number;
  zoom?: number;
  title: string;
  description: string;
  tags: string[];
}
```

The map UI adapts the site design tokens from `DESIGN.md`: card and border tokens frame the map, `primary` marks points, `muted` styles metadata, and the MapLibre-generated controls/popups are normalized in `src/styles/theme.css`. Popup content enters over 150ms (opacity plus `scale: 0.96 → 1`) via `@starting-style`, with `transform-origin` set from MapLibre's `maplibregl-popup-anchor-*` class so the popup grows out of its marker. Only `.maplibregl-popup-content` is animated, because MapLibre positions `.maplibregl-popup` with an inline `transform`. The contact map's `defaultOpen` popup also plays this entrance on load, where the loading overlay mostly covers it.

Future location-list features can build on the JSON registry for `flyTo()` navigation, external popup activation buttons, GeoJSON layers, marker clustering, regional map extents, custom styles, and local PMTiles.

The preferred self-hosting path is MapLibre GL JS plus a locally hosted style document, local sprites and fonts where needed, and a self-hosted regional Protomaps PMTiles file. Do not describe the current OpenFreeMap integration as fully self-hosted or completely private; full infrastructure independence starts with the later PMTiles and local-asset migration.
