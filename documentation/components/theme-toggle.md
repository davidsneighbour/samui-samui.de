# Theme toggle

`src/components/layout/header/ThemeToggle.astro` renders the masthead button that switches between the site's light and dark colour schemes.

The component keeps the dark theme as the static, no-JavaScript fallback. It renders a server-side Morphicons icon initialized with the Lucide `Moon` icon data, then upgrades to the `<morph-icon>` custom element in the browser. The theme update script calls `morphTo()` with Lucide `Moon` or `Sun` icon data when `samui-theme-change` fires or when the button is clicked.

The button remains responsible for the German accessible labels:

* Dark theme active: `Helles Farbschema aktivieren`
* Light theme active: `Dunkles Farbschema aktivieren`

The component script uses one processed module with delegated click handling and an `astro:page-load` resync because the site uses Astro view transitions. That keeps package imports available while still updating each newly swapped-in button after a page swap.

Morphicons is configured with `reducedMotion="user"` so visitors who request reduced motion receive the library's reduced-motion behavior instead of the full spring morph.

## Brush-stroke transition

A click on the toggle does not switch the colours at once. `src/scripts/theme-swoosh.ts` wraps the theme update in `document.startViewTransition()`: the old scheme stays as a still snapshot, and the live new scheme is painted over it through a `clip-path: path()` that a `requestAnimationFrame` loop redraws every frame. The motion rules are in the "Theme switch" entry of the Motion section in [DESIGN.md](../../DESIGN.md).

The parts:

* `src/utils/theme-swoosh.ts` holds the pure geometry. `createSwooshPlan(width, height, random)` decides everything random once per switch (start side: bottom left or bottom right, 50/50; curve bend, stroke width, edge wobble, bristle streaks, droplets, wash origin, duration, and tint). `swooshClipPath(plan, progress)` returns the path data for one moment, and `swooshFilter(plan, progress)` returns the "wet paint" colour filter. Each outline is drawn as a closed Catmull-Rom spline converted to cubic Bézier segments, so the edges curve smoothly instead of kinking at every sample point. All sub-paths share one orientation, so the default `nonzero` fill rule draws their union. Where two shapes overlap (for example the wash and the stroke edge), the join can still show a sharp corner; a clip path cannot soften that.
* `src/scripts/theme-swoosh.ts` runs the transition. It sets `data-theme-swoosh` on `<html>` before the old snapshot is taken and writes the per-frame values to the `--theme-swoosh-clip` and `--theme-swoosh-filter` custom properties. A WAAPI animation on `::view-transition-group(root)` keeps the transition alive for the full duration.
* The global style block in `ThemeToggle.astro` turns off the default cross-fade, applies the two custom properties to `::view-transition-new(root)`, and sets `view-transition-name: none` on every element during the switch. Without that, named elements such as the pagination indicator would cross-fade on their own instead of being painted by the brush.

The theme itself (class, `data-theme`, `color-scheme`, `theme-color` meta, `localStorage`, and the `samui-theme-change` event) is still set by `window.SamuiTheme` in `BaseHead.astro`, inside the transition callback. When `prefers-reduced-motion: reduce` is set, the tab is hidden, or the browser does not support View Transitions, the update runs at once without animation.

A second click during a running stroke starts a new transition; the browser skips the old one, and the run counter in the script stops its frame loop.

`src/test/theme-swoosh.test.ts` checks the geometry with a seeded random source: reproducible plans, nothing painted at the start, full coverage at the end, both start sides, a stroke that always runs from bottom to top, a wash that reaches every corner, finite path data, and a filter that ends at `none`.
