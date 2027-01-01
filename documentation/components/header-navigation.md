# Header navigation

`src/components/layout/header/Header.astro` renders the main navigation in a full-width wrapper immediately after the masthead header. The navigation includes the home, archive, author (`Über Patrick`), and contact links, Pagefind search, and the theme control. Its accessible landmark name is `Hauptnavigation`. `HeaderLink.astro` normalises trailing slashes when comparing paths so canonical directory URLs receive the active underline and `aria-current="page"`.

## Scrolling behaviour

The title and tagline scroll normally. The navigation uses CSS sticky positioning at the top of the viewport, with its existing opaque background covering content scrolling underneath. Its inner grid, spacing, and maximum width remain unchanged. The wrapper has stacking level 40 and the existing bottom-border treatment, as recorded in DESIGN.md.

`src/scripts/header-navigation.ts` observes the real shared footer. When any part of that footer enters the viewport, the navigation returns to normal document flow and scrolls out with the header. Scrolling back into the content restores sticky positioning. Both states retain the bar's original layout space, avoiding content jumps. The weather widget before the footer remains part of the scrolling content.

If keyboard focus is inside the navigation when the footer becomes visible, the bar stays sticky until focus leaves. This keeps a focused link, search field, or theme control visible. There is no scroll animation, so reduced-motion users receive the same behaviour without additional motion.

A ResizeObserver measures the actual navigation height, including an open phone panel's effect on the bar (none, see below). The root's `--header-navigation-height` supplies `scroll-padding-top` so native anchor navigation and scrolling focused elements can leave room for the sticky bar. This is a measured dimension, not a fixed design token. The inset becomes zero when the bar releases at the footer. Existing footnote scroll margins remain additional clearance.

## Phone layout

Below 768px, the sticky bar is one 58px row: a menu button on the left, then a search button and the theme switch on the right. Before, the links, search field, and theme switch wrapped into three rows and covered too much of a small screen. The masthead above still scrolls away normally.

The menu button (Lucide `menu`, `x` while open) opens the four links as a vertical list. The search button (Lucide `search`, `x` while open) opens the Pagefind search row and moves focus into its field. Only one panel is open at a time. Both buttons have `aria-expanded`, `aria-controls`, and a German label that names the action (`Menü öffnen` / `Menü schließen`, `Suche öffnen` / `Suche schließen`). Escape closes the open panel and returns focus to its button. They use the same 44px button style as the theme switch.

The panels are absolutely positioned under the bar and cover the content. If they grew the sticky bar in the page flow, browser scroll anchoring would move the page by hundreds of pixels when a panel opens or closes. The bar's measured height, and with it `--header-navigation-height`, stays at the one-row value.

In the open menu, the moving underline is hidden, because a vertical list has no shared baseline. The current page is marked with `primary` text instead.

The script adds `data-compact` to the navigation and shows the two buttons. Without JavaScript, the buttons stay `hidden` and the full wrapped navigation stays visible. Panels are closed again on each Astro page swap.

## Lifecycle and fallback

The normal Astro module script initialises on first load and on `astro:page-load`. Before a view-transition swap, it disconnects both observers, removes focus listeners, and clears the old root inset. It binds to the new navigation and footer after the swap, including pages reached while already scrolled. Pages without shared navigation clear the previous state and need no setup. There are no global IDs, fixed positioning, scroll-event listeners, or placeholder nodes.

Without JavaScript, the navigation remains CSS-sticky, but footer release and measured anchor clearance are unavailable. Short pages release the bar immediately if their footer is already visible. Footer observation is independent of scroll direction.

## Verification

The browser tests in `src/test/header-navigation.spec.ts` cover mobile and desktop sticking, the phone bar toggles, panels and no-JavaScript fallback, the masthead scrolling away, content passing underneath, footer release and restoration, keyboard focus, anchor clearance, and Astro navigation. Existing masthead tests continue to check the artwork and responsive layout.

```bash
node node_modules/@playwright/test/cli.js test src/test/header-navigation.spec.ts src/test/masthead.spec.ts
```

## Hover indicator

The text-link group uses one decorative, 2px primary-colour underline. It moves to the hovered link, lifts 2px, and returns to the current page when the pointer leaves the navigation. The script sets the line's width in pixels to the measured link width, and moves the line with a transform. Do not stretch a 1px line with `scaleX` instead: any rounding of that one pixel is multiplied over the whole width and makes the right end too long. Each hovered link icon enlarges to 115% without changing the link hit area. These effects apply only to fine hover pointers; search and the theme control retain their existing treatments.

Keyboard focus moves the underline immediately and retains the normal focus ring. Reduced motion removes travel animation, upward movement, and icon enlargement. Pages without an active navigation link hide the underline after hover or focus ends. ResizeObserver remeasures the group and links for wrapping, viewport changes, and font loading. Setup and cleanup share the sticky navigation lifecycle across Astro page swaps. Without JavaScript, the original active and hover borders remain available.
