# Back-to-top button

`src/components/layout/footer/BackToTop.astro` renders a floating button with the German label `Zum Seitenanfang` in the bottom-right corner. `Footer.astro` includes it, so it exists on every page with the shared footer. The full-screen `/timeline/` map has no footer and no button.

## When it shows

The script in `src/scripts/back-to-top.ts` sets `data-visible` on the button. The button is available after the visitor has scrolled down more than 1.5 screen heights.

* **Fine hover pointer (desktop):** visible whenever the page is scrolled down more than 1.5 screens.
* **Touch devices** (`hover: none` or `pointer: coarse`): a permanently visible button would cover text while reading. The button shows only when the visitor scrolls up by at least 24px (the moment they look for a way back) or is within half a screen of the end of the page. It hides again when they scroll down by 24px.
* **Start marker:** a page can mark an element with `data-back-to-top-start`. Once that element's top edge reaches the upper half of the viewport, the button always shows from there downwards, on desktop and touch devices, regardless of scroll distance and direction. It hides again when the visitor scrolls back above that point (unless one of the other rules applies). The homepage marks its "Weitere aktuelle Beiträge" section (`BlogList.astro`, the `recent` group), so the button is there as soon as a visitor reaches the recent posts, for example after the `Weitere Beiträge` jump link. The script uses the first marker on the page.
* While the button has keyboard focus, it stays visible.

The script listens to `scroll` and `resize` passively and updates at most once per frame. It initialises when the module runs and again on `astro:page-load`, because pages without `<ClientRouter />` (the homepage) never fire Astro events.

## What a click does

The click calls `window.scrollTo({ top: 0 })` without a `behavior`, so the root `scroll-behavior` decides: a smooth glide normally and an instant jump with reduced motion (see [In-page scrolling](../features/in-page-scrolling.md)). Focus then moves to the skip link (`a[href="#main"]`) with `preventScroll`, so keyboard users continue at the start of the page instead of on a button that is about to hide. The skip link appears only with a visible keyboard focus, so mouse users do not see it.

## Appearance and motion

* 44px square (`size-11`), base radius, Lucide `ArrowUp` at 20px.
* Inverted colours: `foreground` fill with a `background`-coloured icon and a 2px `background` border. The page alternates between `background` and `card` surfaces; the fill contrasts with `background`, and the border contrasts with `card`, so the edge stays visible on both without a shadow (DESIGN.md forbids elevation shadows).
* Hover: `primary` fill with `primary-foreground` icon, and the arrow lifts by 2px on fine hover pointers. Press: scale 0.96.
* Position: 16px from the right and bottom edges, 32px from the `sm` breakpoint (40rem), and always at least 16px inside the device safe area (`env(safe-area-inset-*)`).
* Show: fades in and rises 8px over 200ms with the entrance curve. Hide: fades out and sinks 8px over 150ms `ease-in`, then becomes `visibility: hidden`, which also removes it from the tab order. The global reduced-motion rule makes both instant.
* `z-index: 30`, below the sticky navigation (40) and tooltips (50), so navigation panels and the search dropdown cover it. Hidden in print.

Without JavaScript the button stays hidden, because it cannot work without a script.

## Tests

`src/test/back-to-top.spec.ts` checks the desktop rule (hidden below 1.5 screens, visible above, click returns to the top, hides, and focuses the skip link) the touch rule (hidden while scrolling down, visible when scrolling up, hidden again when scrolling down, visible at the end of the page), and the homepage start marker (visible from "Weitere aktuelle Beiträge" downwards even while scrolling down on a touch device, hidden again at the top).
