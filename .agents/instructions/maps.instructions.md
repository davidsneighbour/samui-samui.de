---
applyTo: "src/components/ui/map.tsx,src/components/ui/map-*.ts,src/config/maps.ts,src/data/map-points.*,src/components/features/contact/ContactMap.tsx,src/components/features/life-timeline/**"
description: Selected MapLibre and OpenFreeMap stack, map data, and map component rules
---

# Interactive maps

## Selected stack

The selected mapping stack is MapLibre GL JS as the open-source renderer and OpenFreeMap as the initial MapLibre-compatible vector style and tile provider. These are separate concerns: MapLibre renders maps in the browser, while OpenFreeMap supplies the hosted style document, tiles, sprites, glyphs, fonts, and related assets. Open-source rendering does not make a hosted tile provider free, private, unlimited, or production-suitable by default.

* Do not use Google Maps, Google Maps APIs, Mapbox, Google-hosted map assets, CDN-loaded map JavaScript or CSS, API-key-dependent map services, or `tile.openstreetmap.org` as an assumed unlimited production tile CDN.
* Leaflet remains valid for future simple raster-map needs, but it is not the selected initial stack because this site needs full control over vector map styling. OpenLayers is not selected because its GIS surface area is unnecessary for the current requirements.

## Privacy

The OpenFreeMap setup requires no Google dependency, Mapbox token, account, or API key. It still makes external requests to `tiles.openfreemap.org`, which discloses ordinary connection metadata such as the visitor IP address to that host. Do not describe this as fully self-hosted, anonymous, completely private, or GDPR-compliant merely because MapLibre is open source. The long-term privacy and independence path is MapLibre GL JS with a locally hosted style document, local sprites and fonts where required, and a self-hosted regional Protomaps PMTiles file. Do not implement PMTiles until a future requirement asks for full self-hosting.

## Data and configuration

* Central map settings MUST live in `src/config/maps.ts`.
* Reusable point data MUST live in `src/data/map-points.json` and be read through `src/data/map-points.ts`. Do not scatter coordinate literals through page templates.
* Each point MUST have `slug`, `latitude`, `longitude`, `title`, `description`, and `tags` fields, with `zoom` optional.
* MapLibre coordinate arrays use `[longitude, latitude]` order, even when component APIs accept named `latitude` and `longitude` props.

## Components

* Map UI SHOULD use the local mapcn-style React primitive in `src/components/ui/map.tsx` when the surface needs an interactive MapLibre map.
* Astro pages should hydrate map islands only when needed (for example `client:visible` for maps below the fold).
* Map components MUST import MapLibre CSS through the module graph, validate finite latitude, longitude, and zoom values, render local accessible HTML or SVG markers, build popups with React or DOM-rendered escaped text rather than `innerHTML`, support multiple instances without global IDs or `window` state, respect reduced-motion preferences for camera animations, and clean up map instances and listeners when components unmount.
* Map UI MUST adapt existing `DESIGN.md` tokens instead of inventing one-off colors, radii, or spacing.
* When CSP changes are required, document the exact directives and hosts being added.
