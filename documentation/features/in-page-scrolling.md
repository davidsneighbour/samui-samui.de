# In-page scrolling

Jumps to a target on the same page glide instead of snapping, so visitors see that they stay on the page they are reading. Arriving on a page always jumps instantly, so a link to an anchor on another page does not look like an in-page jump.

Examples of in-page jumps: the homepage links "Weitere Beiträge" and "Und sonst?", footnote references and return links, and the skip link to `#main`.

## How it works

`src/styles/theme.css` sets `scroll-behavior: smooth` on `<html>`, but only when the visitor has no reduced-motion preference and `<html>` does not carry `data-instant-scroll`. Same-page fragment links then use the browser's native smooth scrolling. Astro's `<ClientRouter />` handles same-page hash links as native fragment navigation, so the CSS applies there too. The browser picks the speed from the distance: in Chromium, the homepage "Und sonst?" jump (about 6,300px at 1280×800) took about 1.3s, and "Weitere Beiträge" (about 2,300px) about 0.8s.

`data-instant-scroll` keeps arrivals instant:

* An inline script in `src/components/layout/head/BaseHead.astro` sets it while the page is parsed, before the browser scrolls to a URL fragment on the first load.
* `src/scripts/in-page-scrolling.ts` sets it on the incoming document in `astro:before-swap`. Astro copies the `<html>` attributes during the swap and then scrolls to the fragment of the new page.
* The same module removes it one frame after the window `load` event (first load) and after `astro:page-load` (after a swap). Both are needed, because pages without `<ClientRouter />`, such as the homepage, never fire Astro events.

The router's own scroll calls (scroll to top on a new page, scroll restoration on back and forward) pass `behavior: "instant"` and are not affected.

Focus behaviour is unchanged: the browser moves focus to a focusable target (for example the homepage section headings with `tabindex="-1"`), and the sticky navigation offset comes from `scroll-padding-top` in `Header.astro`.

## Why native scrolling and no library

Lenis is a smooth-scrolling library that, by default, also takes over wheel and touch scrolling for the whole page. The goal here is only to animate in-page jumps, which the browser does natively, respects reduced motion through CSS, and cancels when the visitor scrolls during the glide. Native scrolling adds no dependency and no JavaScript on the scroll path. The trade-off is that the speed and easing are chosen by the browser and cannot be tuned.

## Reduced motion

With `prefers-reduced-motion: reduce`, every jump is instant: the smooth rule only applies under `no-preference`, and the global reduced-motion rule in `theme.css` sets `scroll-behavior: auto`.

## Tests

`src/test/in-page-scrolling.spec.ts` checks that a homepage jump passes through many scroll positions and focuses its target, that a first load with a fragment jumps at once, and that reduced motion keeps same-page jumps instant.
