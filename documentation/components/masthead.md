<!-- markdownlint-disable MD013 -->
# Masthead

`src/components/layout/header/Header.astro` owns the site masthead, including the title, tagline, header search control, navigation, and all masthead-specific CSS. The navigation is a sibling of the masthead header so it can remain sticky independently; see [Header navigation](header-navigation.md).

The home link contains real, server-rendered HTML text from `setup.title` in `src/data/setup.json`. The existing `sr-only` utility visually hides this exact text equivalent of the artwork while retaining it in the HTML and accessibility tree. The link derives its accessible name from this text; it does not rely on an `aria-label` alone. Visible lettering uses outlined Panton Heavy from the selected logo kit; changing the site name requires regenerating those outlines, as well as updating `setup.title`.

The tagline shown under the title uses `setup.siteDescription` from the same file — `setup.json` is the source of truth for both, and `src/data/iumas.json` is a historical archive only (see [`documentation/features/iumas.md`](../features/iumas.md)). Changing the visible tagline means editing `setup.json`, not `iumas.json`; append a matching dated entry to `iumas.json` in the same change so the `/iumas/` history stays complete.

The tagline is also a link to the homepage, like the title above it, so a click on the title or the tagline leads home (the small info icon beside the tagline still opens `/iumas/`). It keeps its text styles and has no underline. Because the title link already goes to the same place, the tagline link has `tabindex="-1"`: keyboard users get one tab stop for both, and screen readers still list it as a link.

On the homepage only, `Header` receives `homepage` and renders the masthead wrapper as one `h1` containing the existing title text and description. Other routes retain a `div` wrapper. The existing `font-normal` utility preserves the masthead’s inherited weight against the global heading rule; artwork, tagline styling, spacing, and design tokens stay unchanged. The tagline wrapper uses a `span` so the heading contains valid phrasing content.

## Photo-cut logo and responsive title

The selected revision A island symbol sits on the left, and `Samui?` and `Samui!` remain on two left-aligned lines on the right at every viewport width. One SVG `<image>` draws `/assets/header/header-201906.jpg` over the complete composition. A combined alpha `<mask>` contains the island, both outlined words, and their separate punctuation, so the photograph continues across all three shapes without repetition. `preserveAspectRatio="xMidYMid slice"` covers the full canvas. The island uses `fill-rule="evenodd"`, preserving transparent `?!` holes that reveal the active header background in both themes.

The source artwork comes from `src/assets/brand/samui/selected/symbol-reversed.svg` and `src/assets/brand/samui/panton-wordmark.json`. Astro imports their source at build time; there are no external image hosts, CSS data URLs, or new CSP directives. The single home link exposes the site title as HTML link text and to assistive technology, while the decorative SVG is hidden to prevent duplicate announcements. A visible two-tone focus indicator (cream `ring-contrast` band, coral `ring` outline) uses the existing radius token. No JavaScript is required for the photo treatment or theme response, and the SVG remains intact after Astro view transitions.

The artwork uses a 900 × 300 viewBox and scales to `min(calc(100vw - 32px), 1200px)`, giving 16px on each side and capping the artwork at 1200px on large screens. It spans the viewport independently of the article and navigation columns; the former stepped container limits are removed. The island’s 256-unit canvas is scaled by 1.2 and translated by (0, 3). Both word paths have a normalised 48-unit cap height. The first line uses scale 1.92645 at (294.30657, 45.46975), and the second uses scale 2 at (294.24, 171.46975). The slight first-line reduction preserves the visible left edge while aligning the question and exclamation dot centres vertically, restoring the earlier masthead’s optical treatment. These direct path positions centre the title against the detailed coastline. The simplified coastline preserves all four extrema, so its bounds match the detailed coastline and no mobile-only vertical word translation is needed. Keep the artwork paths directly inside the mask, with the question mark and exclamation mark separate from their letters so hover can change punctuation independently. These composition values are recorded in DESIGN.md. Separate logo uses at 32 px and below continue to use the island silhouette alone.

The decorative divider is one SVG containing a continuous horizontal line and two mirrored flourishes. All strokes use the same primary colour and 1.5px thickness. Nested ornament viewports retain the existing 48 × 20 proportions and clamp(3rem, 14vw, 9rem) width. Background-coloured rectangles hide the continuous line beneath the curls; the ornament strokes draw over them. This removes the CSS/SVG rendering boundary and keeps the line continuous through responsive desktop sizing. No JavaScript or external assets are required.

The masthead has no outer top padding, and the divider/tagline wrapper has no top margin or top padding at any viewport width. The SVG canvas provides the vertical clear space around the artwork. Horizontal padding and the wrapper’s bottom padding remain unchanged, preserving the SVG canvas, island proportions, word positions, and photograph crop.

## Hover and focus response

When a visitor hovers the home link with a fine pointer, or focuses it with the keyboard, five layers change together over 700ms with the entrance curve:

* **Window drift** — the photograph scales to 1.04 and moves by (-8, -3) viewBox units. The island and words do not drift with it, so the picture seems to move behind cut-out windows. The 4% scale gives 18 × 6 units of overscan, which covers the movement, so no canvas edge appears inside a shape.
* **Dusk** — a `primary`-coloured rectangle with `mix-blend-mode: multiply` fades from 0 to 0.55 opacity and deepens the photograph.
* **Question and answer** — a `<use>` copy of the `Samui?` path (`#masthead-word-question`), filled with the page `background` colour, fades from 0 to 0.35 opacity. The question line recedes and `Samui!` stays bright.

* **Full-height exclamation prototype** — the final `!` grows proportionally from SVG scale 2 to 4.56773 and moves from centre (737.13293, 219.08187) to (758.2981, 156.6) viewBox units. Its top and bottom align with the combined visible word bounds. The question mark fades from opacity 1 to 0 while the exclamation grows into its space, keeping the large mark beside the letters rather than outside the wordmark. The gap from the final I to the enlarged exclamation dot matches the U–I gap (9.7616 viewBox units). The mark returns on hover/focus exit. Reduced motion keeps the exclamation at its resting shape and position and leaves the question mark visible. This is an experimental visual treatment for review.

* **First line grows** — together with the exclamation, the `Samui?` letters grow from SVG scale 1.92645 to 2, the same size as `Samui!`. The top-left corner stays fixed: the translation changes from (294.30657, 45.46975) to (294.24, 45.46975), so the left edge stays aligned with the second line and the top edge with the enlarged exclamation. The grown line ends about 10 viewBox units before the exclamation, and the gap between the lines shrinks from 31.6 to 28 units. The `<use>` veil does not match the hover and focus selectors, so it gets the same growth as a transform relative to its resting placement (`scale(1.03818)` about the line's top-left corner); both states use the same transform function list, so the veil tracks the letters during the transition. The `Samui!` letters and the island stay fixed. Reduced motion keeps the line at its resting size.

The alpha `mask` sits on a `<g>` that wraps the photograph and the dusk rectangle, not on the `<image>`. A mask on a transformed element moves with that element, which would shift the cut-out shapes together with the photograph. An alpha mask supports a real opacity fade of the question-mark cut-out, which a clip path does not. The effect uses only `transform` and `opacity`; Safari does not support CSS `filter` on SVG child elements. Touch devices get no hover state. The global reduced-motion rule in `theme.css` makes the change instant.

### Cursor already on the masthead

Browsers recompute `:hover` only on the next pointer event. Without help, a masthead that appears under a cursor that does not move stays at rest. After a client-router swap, for example a click on the masthead, the browser knows the cursor position, but it does not always mark the new masthead as hovered. After a full page load, for example a reload or a link from a page without `<ClientRouter />`, the new document does not know where the cursor is at all.

`src/scripts/masthead-pointer.ts` (installed from `Header.astro`) keeps the last mouse position in memory. On `pagehide` it writes that position, the viewport size, and a timestamp to `sessionStorage` under `samui-masthead-pointer`. The next document reads the entry once and deletes it. It uses the position only when the entry is at most 10 seconds old and the viewport size is the same. After two animation frames, so that the resting state renders first and the CSS transition plays, the script checks `document.elementFromPoint()`. If the position is on the masthead link, it sets `data-pointer-over`, which the CSS treats like `:hover` inside the fine-pointer media query and in the reduced-motion reset. The first `pointermove` removes the attribute, and the browser's own hover state takes over. The same check runs on `astro:page-load` after client-router swaps; there Chromium usually updates `:hover` itself, and the check then does nothing. Touch and pen input clear the remembered position. A cursor that leaves the window clears it too.

The privacy policy lists this `sessionStorage` entry in its browser-storage list. A change to the entry's contents or lifetime MUST update that text in the same change.

### Easter egg: the whole painting

A quick left-right scrub with the mouse over the masthead shows the whole header painting in place of the cut-outs. `src/scripts/masthead-painting.ts` (installed from `Header.astro`) counts horizontal direction changes of a mouse pointer on the masthead link. A change counts only after at least 30 CSS pixels of travel in one direction, and 4 changes within 1 second set `data-painting` on the link. A slow back-and-forth or ordinary hovering does not trigger it. Touch and pen input never do. The listeners are delegated to the document, so they also work after client-router swaps.

The painting is a second `<image>` of the same `header-201906.jpg` file, so the browser makes no extra request. It shows the complete 1000 × 400 image, scaled to the canvas height (750 × 300 units) and centred on the visible canvas at x = 31.76094. A `clipPath` hides the file's last two pixel columns, which are a light scan edge that the normal header crop never shows. While `data-painting` is set, the masked group (`.masthead__cutout`) and the `Samui?` veil fade to opacity 0 and the painting fades to 1, over 700ms with the entrance curve. The painting stays while the pointer is on the link and fades back out when the pointer leaves. The global reduced-motion rule makes the swap instant. There is no keyboard equivalent; the effect is a hidden extra, not content.

## Development preview

The dev server exposes `/tests/masthead` for visual checks. It shows boxed iframe previews at common viewport widths, so each preview has its own media query environment. The frame URL is `/tests/masthead-frame`.

The route is declared in `src/pages/tests/[...path].astro`. `getStaticPaths()` returns no paths in production builds, so `npm run build` does not emit the testing page.

## Automated checks

The Playwright masthead checks in `src/test/masthead.spec.ts` cover two left-aligned word paths at all tested widths, a single elephant image clipped through all three shapes (the mask sits on its wrapper group), the even-odd island cut-out, real home-link text, the accessible home-link name, initial HTML and accessibility with JavaScript disabled, aligned punctuation-dot centres, vertical centring against the active island, and absence of horizontal overflow. Run the installed test package directly when the generic Playwright executable resolves a different version:

```bash
node node_modules/@playwright/test/cli.js test src/test/masthead.spec.ts
```

Visual checks cover light and dark themes. The mask geometry lives inside the same SVG as its image and therefore travels with the header during an Astro view transition.

The masthead uses the full documented OSM coastline at viewport widths of 768px and above, and the simplified 50-vertex contour below 768px. Both cuts use the same selected punctuation geometry, canvas, and scale. CSS selects the visible island mask path; one photograph covers the composition in either case. The tagline is constrained to the same responsive width and can wrap on narrow screens.

The island’s `?!` now uses exact outlined Panton Heavy glyphs from the same font as both title lines. The source font’s rounded-square dots and stroke shapes are preserved with uniform scaling; both responsive coastlines use this same punctuation.

The visible island-to-wordmark gap is approximately 25.98 viewBox units with the documented OSM contour. The word positions and single continuous photo crop retain the approved composition. The 1200px maximum width limits enlargement of the source photograph.

The masthead viewBox starts at x = -43.23906 while retaining its 900 × 300 size. This balances the empty horizontal margins around the visible island-and-title block, aligning its centre with the decorative divider and tagline without resizing the artwork, changing the internal gaps, or moving the image relative to its mask shapes.

## Text equivalent and search engines

The decorative SVG paths are artwork, not selectable lettering. The sibling text span supplies the exact site name without introducing another visible title or changing each page’s heading hierarchy. It is present in the initial HTML with JavaScript disabled and survives Astro navigation with the header. This provides descriptive home-link text in line with [Google’s link guidance](https://developers.google.com/search/docs/crawling-indexing/links-crawlable). Google’s [hidden-text policy](https://developers.google.com/search/docs/essentials/spam-policies#hidden-text-and-link-abuse) permits text intended for screen readers. This is an equivalent of the visible brand name, not additional search keywords; no ranking or indexing outcome is guaranteed. Dragging across the SVG still does not select the visible wordmark.

Both final punctuation marks have their own alpha-mask paths, split from the existing outlined artwork at build time. The question mark fades out as the exclamation grows across both lines into its space on fine-pointer hover and keyboard focus, over the existing 700ms entrance curve. The `Samui?` letters grow to the size of `Samui!`, the `Samui!` letters and island retain their dimensions, and one continuous photograph still covers the complete artwork. With reduced motion, both punctuation marks keep their resting state.
