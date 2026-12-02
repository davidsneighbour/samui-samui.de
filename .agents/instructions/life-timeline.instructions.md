---
applyTo: "src/pages/timeline.astro,src/components/features/life-timeline/**,src/data/life-timeline.*,src/config/life-timeline.ts"
description: Data-driven rules for the experimental life timeline map at /timeline/
---

# Life timeline map (`/timeline/`)

`src/pages/timeline.astro` (main component `src/components/features/life-timeline/LifeTimelineMap.tsx`, with supporting pieces in the same folder) is an experimental, data-driven animated timeline map built on the map primitives. See [life timeline](../../documentation/features/life-timeline.md) for the full schema and architecture. The map rules in `maps.instructions.md` also apply.

Agents editing or extending it MUST:

* treat it as data-driven: add or edit content in `src/data/life-timeline.json`, not by branching on specific years or locations in component code;
* reference locations by `slug` into `src/data/map-points.json` (`{ point: 'some-slug' }`) and never duplicate `latitude` or `longitude` inside `life-timeline.json`;
* keep `[longitude, latitude]` ordering at MapLibre API boundaries (`LifeTimelineCamera.tsx`, `journey-animation.ts`), even though the data model and resolved types use named `latitude` and `longitude`;
* keep journey and camera animations respecting `prefers-reduced-motion`: the 2005 plane-journey animation and all camera transitions have a reduced-motion path that skips prolonged motion without dropping any textual information;
* keep all visitor-facing text (titles, descriptions, control labels, error messages) in German, matching the rest of the site's content language.
