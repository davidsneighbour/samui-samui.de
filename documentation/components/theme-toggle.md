# Theme toggle

`src/components/layout/header/ThemeToggle.astro` renders the masthead button that switches between the site's light and dark colour schemes.

The icon shows what a click does, not the current scheme: a sun in dark mode (click activates light) and a moon in light mode (click activates dark). The page itself already shows the current scheme, so the icon names the action, like the label and tooltip do.

The component keeps the dark theme as the static, no-JavaScript fallback, so it renders a server-side Morphicons icon initialized with the Lucide `Sun` icon data, then upgrades to the `<morph-icon>` custom element in the browser. The theme update script calls `morphTo()` with Lucide `Sun` or `Moon` icon data when `samui-theme-change` fires or when the button is clicked, and sets `data-icon="sun"` or `data-icon="moon"` on the button.

The button remains responsible for the German accessible labels, which also name the action:

* Dark theme active (sun icon): `Helles Farbschema aktivieren`
* Light theme active (moon icon): `Dunkles Farbschema aktivieren`

The button has no `aria-pressed`. A toggle button must keep the same label in both states; this one changes its label with the theme, so a pressed state would be announced as, for example, "Helles Farbschema aktivieren, pressed". The script removes any stale `aria-pressed` attribute.

The component script uses one processed module with delegated click handling and an `astro:page-load` resync because the site uses Astro view transitions. That keeps package imports available while still updating each newly swapped-in button after a page swap.

The theme itself is applied by the inline script in `BaseHead.astro`, which runs once per session. A client-router swap copies the new page's `<html>` attributes (`class="dark"`, no `data-theme`), so that script listens for `astro:after-swap` and applies the current theme again before the new page is shown. Without it, a light theme fell back to dark after every client-side navigation until the next full load.

Morphicons is configured with `reducedMotion="user"` so visitors who request reduced motion receive the library's reduced-motion behavior instead of the full spring morph.

## Hover and focus cue

On hover (only with a fine hover pointer) and on keyboard focus, the icon grows to 1.1 and turns: the sun rotates by 45°, one ray step, and the moon tilts by -20°. Both use 200ms with the entrance curve. The cue does not preview the other icon; the icon change happens on click, in sync with the brush-stroke transition below. After a click, the cue comes back with the next pointer movement. Reduced motion turns the cue off.

## Brush-stroke transition

A click on the toggle does not switch the colours at once. `src/scripts/theme-swoosh.ts` wraps the theme update in `document.startViewTransition()`: the old scheme stays as a still snapshot, and the live new scheme is painted over it through a `clip-path: path()` that a `requestAnimationFrame` loop redraws every frame. The motion rules are in the "Theme switch" entry of the Motion section in [DESIGN.md](../../DESIGN.md).

The parts:

* `src/utils/theme-swoosh.ts` holds the pure geometry. `createSwooshPlan(width, height, random)` decides everything random once per switch (start side: bottom left or bottom right, 50/50; curve bend, stroke width, edge wobble, bristle streaks, droplets, wash origin, duration, and tint). `swooshClipPath(plan, progress)` returns the path data for one moment, and `swooshFilter(plan, progress)` returns the "wet paint" colour filter. Each outline is drawn as a closed Catmull-Rom spline converted to cubic Bézier segments, so the edges curve smoothly instead of kinking at every sample point. All sub-paths share one orientation, so the default `nonzero` fill rule draws their union. Where two shapes overlap (for example the wash and the stroke edge), the join can still show a sharp corner; a clip path cannot soften that.
* `src/scripts/theme-swoosh.ts` runs the transition. It sets `data-theme-swoosh` on `<html>` before the old snapshot is taken and writes the per-frame values to the `--theme-swoosh-clip` and `--theme-swoosh-filter` custom properties. A WAAPI animation on `::view-transition-group(root)` keeps the transition alive for the full duration.
* The global style block in `ThemeToggle.astro` turns off the default cross-fade, applies the two custom properties to `::view-transition-new(root)`, and sets `view-transition-name: none` on every element during the switch. Without that, named elements such as the pagination indicator would cross-fade on their own instead of being painted by the brush.

The theme itself (class, `data-theme`, `color-scheme`, `theme-color` meta, `localStorage`, and the `samui-theme-change` event) is still set by `window.SamuiTheme` in `BaseHead.astro`, inside the transition callback. When `prefers-reduced-motion: reduce` is set, the tab is hidden, or the browser does not support View Transitions, the update runs at once without animation.

A second click during a running stroke starts a new transition; the browser skips the old one, and the run counter in the script stops its frame loop.

`src/test/theme-swoosh.test.ts` checks the geometry with a seeded random source: reproducible plans, nothing painted at the start, full coverage at the end, both start sides, a stroke that always runs from bottom to top, a wash that reaches every corner, finite path data, and a filter that ends at `none`.
