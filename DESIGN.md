---
name: Samui? Samui!
version: 1.0.0
description: >-
  A 20-year-old personal blog about expat life on Koh Samui, Thailand,
  rebuilt in Astro. The default dark palette and masthead treatment are
  inherited from the site's long-running Bootstrap/Hugo theme, with a
  documented light theme added as an alternate reading mode.
colors:
  background: "#290e1c"
  foreground: "#f5f1e6"
  card: "#f1ecd8"
  card-foreground: "#2b2929"
  primary: "#ec7263"
  primary-foreground: "#2b2929"
  secondary: "#3d1a2b"
  secondary-foreground: "#f5f1e6"
  muted: "#e5dfc7"
  muted-foreground: "#6b6250"
  accent: "#e5dfc7"
  accent-foreground: "#2b2929"
  link: "#b8402f"
  border: "#d9d3ba"
  ring: "#b8402f"
  ring-contrast: "#f1ecd8"
  masthead-tagline: "#e2e2b6"
typography:
  brand-masthead:
    fontFamily: Panton
    fontWeight: 900
    fontSize: 40px
    lineHeight: 0.85
  heading:
    fontFamily: Panton
    fontWeight: 700
  post-title:
    fontFamily: Panton
    fontWeight: 700
  body-md:
    fontFamily: Panton
    fontWeight: 400
    fontSize: 16px
    lineHeight: 1.5
  nav-link:
    fontFamily: Panton
    fontWeight: 400
    fontSize: 14px
  nav-link-active:
    fontFamily: Panton
    fontWeight: 400
    fontSize: 14px
  label-xs:
    fontFamily: Panton
    fontWeight: 400
    fontSize: 12px
  body-sm:
    fontFamily: Panton
    fontWeight: 400
    fontSize: 14px
  heading-sm:
    fontFamily: Panton
    fontWeight: 700
    fontSize: 18px
  heading-md:
    fontFamily: Panton
    fontWeight: 700
    fontSize: 20px
  heading-lg:
    fontFamily: Panton
    fontWeight: 700
    fontSize: 24px
  post-title-mobile:
    fontFamily: Panton
    fontWeight: 700
    fontSize: 28px
  heading-xl:
    fontFamily: Panton
    fontWeight: 700
    fontSize: 30px
  heading-2xl:
    fontFamily: Panton
    fontWeight: 700
    fontSize: 36px
rounded:
  sm: 8px
  md: 12px
  lg: 10px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 40px
components:
  button-default:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: 16px
    height: 40px
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.md}"
    padding: 16px
    height: 40px
  button-outline:
    backgroundColor: transparent
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: 16px
    height: 40px
  button-lg:
    rounded: "{rounded.lg}"
    padding: 32px
    height: 44px
  button-sm:
    rounded: "{rounded.sm}"
    padding: 12px
    height: 36px
  badge-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.sm}"
    padding: 8px
    height: 24px
  badge-muted:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.sm}"
    padding: 8px
    height: 24px
  badge-outline:
    backgroundColor: transparent
    textColor: currentColor
    rounded: "{rounded.sm}"
    padding: 8px
    height: 24px
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.md}"
    padding: 16px
  avatar:
    rounded: "{rounded.full}"
    size: 96px
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.md}"
    padding: 12px
  nav-link:
    textColor: "{colors.foreground}"
    typography: "{typography.nav-link}"
  nav-link-hover:
    textColor: "{colors.primary}"
  body-link:
    textColor: "{colors.link}"
  ghost-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
  muted-text:
    textColor: "{colors.muted-foreground}"
---

<!-- markdownlint-disable-next-line title-case-style -->
# DESIGN.md

## Overview

"Samui? Samui!" is a personal blog running since 2005, migrated from a
Hugo + Bootstrap theme to Astro + Tailwind CSS v4. The design goal of the
migration is **parity, not redesign** — every token in this document was
extracted from the live site's compiled CSS
(`legacy` theme.min.css) and from `src/styles/theme.css`, not invented.
Where the two rebuilds necessarily diverge (Bootstrap's grid vs. Tailwind
utilities), the visual *result* — colors, the masthead effect, spacing
rhythm — stays identical.

The default tone is warm-dark: a deep maroon background, a
cream/parchment card surface for content, and a single coral accent used
sparingly for links, focus rings, and the brand type's photo-clip
effect. The site now offers a light reading mode, but the dark maroon
theme remains the no-JavaScript and first-visit fallback so the migrated
site still opens with the long-running visual identity intact.

Tailwind v4 utilities resolve through runtime CSS variables: `:root`
holds the light-mode values, `.dark` holds the legacy dark values, and
`<html class="dark">` ships in every document shell. The inline theme
script in `BaseHead.astro` may remove `.dark` before the body renders
when the reader has selected light mode.

## Colors

The frontmatter `colors` block records the dark/default delivered
theme. The complete mode matrix in `src/styles/theme.css` is:

| Token | Light Value | Dark Value | Usage |
| --- | --- | --- | --- |
| `background` | `#f8f3e6` | `#290e1c` | Page background (`body`, `header`, `footer`). Light mode uses warm parchment; dark mode uses the legacy deep maroon. |
| `foreground` | `#2b2929` | `#f5f1e6` | Default text on `background`. |
| `card` | `#fffaf0` | `#f1ecd8` | Content surface — post bodies, the page wrapper card. |
| `card-foreground` | `#2b2929` | `#2b2929` | Text on `card`. |
| `primary` | `#b8402f` | `#ec7263` | Coral accent. Buttons, active nav underline, masthead tagline divider. Light mode uses the darker contrast-safe coral because it appears more often against pale surfaces. |
| `primary-foreground` | `#fffaf0` | `#2b2929` | Text on `primary`. |
| `secondary` | `#eadfca` | `#3d1a2b` | Secondary buttons and subdued fills. |
| `secondary-foreground` | `#3d1a2b` | `#f5f1e6` | Text on `secondary`. |
| `muted` / `accent` | `#eee4d2` | `#e5dfc7` | Subtle fills (hover states, ghost buttons). Same value used for both roles within each mode today. |
| `muted-foreground` | `#635846` | `#6b6250` | De-emphasized text on `card`. |
| `link` | `#8f2f24` | `#b8402f` | Body-text links. Both are darkened coral values selected for readable small text on the active `card` color. |
| `border` | `#d7c9b1` | `#d9d3ba` | Card/input borders. |
| `ring` | `#b8402f` | `#b8402f` | Focus ring — matches the contrast-safe coral family, not always `primary`, for small UI readability. Outer tone of the two-tone focus indicator. |
| `ring-contrast` | `#fffaf0` | `#f1ecd8` | Inner cream band of the two-tone focus indicator (same values as `card`). |
| `masthead-tagline` | `#6b2438` | `#e2e2b6` | Masthead description text in `Header.astro`. Dark mode keeps the exact legacy `.blogdescription` color; light mode uses a deeper maroon so the small viewport-scaled text remains readable on parchment. |

**Note on lint warnings:** `design.md lint` flags `border`, `ring`,
`ring-contrast`, and `masthead-tagline` as "never referenced by any
component." This is expected, not a gap to fix: `border`/`ring`/
`ring-contrast` have no matching slot in the DESIGN.md component-token
schema (`component_sub_tokens` doesn't define a border or focus-colour
property), so they're used directly in CSS (`border-border`, the
`focus-ring` utility) rather than through a `components.*` mapping; `masthead-tagline` is a component-specific CSS
variable used by `Header.astro`, and the schema has no dedicated field
for this bespoke masthead text color.

**Theme persistence:** `BaseHead.astro` owns the inline script that reads
and writes `localStorage["samui-theme"]`. Only `light` and `dark` are
valid stored values; missing or invalid values fall back to `dark`.

**Masthead tagline:** `.masthead__tagline` in `Header.astro` uses the
dedicated `--masthead-tagline` variable. The dark value (`#e2e2b6`) is
the exact legacy `.blogdescription` color; the light value (`#6b2438`)
is intentionally darker for contrast on the light page background.

### Month activity indicator

The archive's year overview shows twelve small dots per year, one per
month, signaling how many posts that month had (0 / few / some / many).
Rather than a new hue or a net-new frontmatter token, this reuses the
existing `primary` token at four opacity steps — it stays inside the
site's one accent color instead of introducing a second color language,
and doesn't require a `design.md lint` change since no new token is
declared:

| Level | Meaning | Class |
| --- | --- | --- |
| none | 0 posts | `border border-border bg-transparent` (hollow, not just "0% opacity fill") |
| few | 1–4 posts | `bg-primary/25` |
| some | 5–19 posts | `bg-primary/60` |
| many | 20+ posts | `bg-primary` |

The "none" level is a hollow ring rather than a fourth opacity step so
the empty state reads as a distinct shape, not merely "very faint" —
this is what keeps the indicator understandable without relying on
color contrast alone. The dots are always paired with the actual post
count in text (in the year row and, expanded, in each month row), so
the dots themselves are decorative (`aria-hidden="true"`) rather than
the sole carrier of the information. Hovering a dot also reveals its
month abbreviation via a plain CSS `attr()` tooltip (`.month-dot` in
`theme.css`, 12px, the smallest step of the type ramp) — a supplementary mouse affordance, not a second carrier,
so the dots stay non-focusable rather than gaining 252 new tab stops.

Thresholds are computed per year, not against the whole archive: for
each year, its own busiest active month is "many" and its own
least-busy active month is "few", with "some" in between (#1652).
Earlier versions used fixed archive-wide thresholds (tuned against the
real per-month distribution: 157 months have ≥1 post, median 5, 75th
percentile 21, max 93 in a single month) — that made every low-volume
recent year read as uniformly faded next to peak years like 2005–2007,
since nothing in a 3-post year could reach the "many" threshold tuned
for a 93-post month. Per-year scaling means every year shows its own
internal month-to-month contrast, at the cost of no longer being able
to compare absolute volume between years by dot color alone (the
"Beiträge" count text next to each year is the source for that).

### Pagefind component UI

The search UI uses Pagefind's Component UI web components, but its theme is not
an independent design system. `src/styles/theme.css` maps Pagefind's `--pf-*`
custom properties onto the existing Samui tokens:

| Pagefind role | Samui token source |
| --- | --- |
| Text | `card-foreground` and `muted-foreground` |
| Surface | `card`; header search scopes the compact input to `accent` |
| Borders and focus | `border`; focus uses the site's two-tone focus indicator, replacing Pagefind's own focus styles |
| Hover and skeleton fills | `accent`, `muted`, and `card` |
| Highlight mark | `primary` |
| Typography | `--font-sans` / Panton |
| Radius | `--radius - 4px`, matching compact controls |

The header search uses the compact `<pagefind-searchbox>` dropdown variant so
it behaves like an inline masthead control beside the text-link navigation. Its
input background is scoped to the existing `accent` token for a lighter,
yellowed parchment surface, and its search icon is Pagefind's
`--pf-icon-search` variable set to the Lucide binoculars shape. The `/suche/`
page uses the composable primitives (`input`, filter dropdowns, summary,
results) for a fuller search surface without introducing new visual tokens.

## Typography

### Type scale

The live site uses Tailwind's default size steps plus one arbitrary step for post titles. These are the sizes in use; do not add a step between them.

| Token | Size | Tailwind | Used for |
| --- | --- | --- | --- |
| `label-xs` | 12px | `text-xs` | Figure captions, post-navigation labels, archive group labels, life-stat figures, month-dot tooltip. The smallest size on the site. |
| `body-sm` / `nav-link` | 14px | `text-sm` | Tag badges (uppercase), navigation, metadata, dates, breadcrumbs, footnotes, form help text. The most common UI size. |
| `body-md` | 16px | `text-base` | Body copy and prose. |
| `heading-sm` | 18px | `text-lg` | Section headings on archive and index pages. |
| `heading-md` | 20px | `text-xl` | Life-timeline description title from `sm` up. |
| `heading-lg` | 24px | `text-2xl` | Compact post titles in lists, taxonomy page titles, prose `h2`. |
| `post-title-mobile` | 28px | `text-[1.75rem]` | Default post title below `sm`. |
| `heading-xl` | 30px | `text-3xl` | Page titles, default post title from `sm`. |
| `heading-2xl` | 36px | `text-4xl` | Page titles and default post title from `md`. |
| `brand-masthead` | 40px | — | Masthead reference size (the live masthead is outlined SVG). |

12px is acceptable for short labels but not for running text; do not use it for sentences. The one documented exception is the captions of the author-block life bar (see [Author block life bar](#author-block-life-bar)). Badges are 14px with a 24px minimum height (`min-h-6`) so their uppercase labels stay legible and each badge link meets the 24px target size (WCAG 2.5.8) without relying on the spacing exception.

Font family is **Panton** everywhere (`--font-sans`), self-hosted as
woff2/woff under `public/assets/webfonts/`, loaded via `@font-face` in
`theme.css`. Weights actually registered: 400 (regular + italic), 600
(bold), 700 (extra-bold), 900 (heavy) — the font ships 100–900 on disk,
but only these faces are wired into CSS, deliberately, to avoid unused
`@font-face` requests.

* **Thai fallback** — `--font-sans` is
  `"Panton", "Anuphan Variable", ui-sans-serif, system-ui, sans-serif`.
  Panton has no Thai glyphs, so any Thai character in otherwise-Latin
  content (mixed German/Thai strings, `<span class="thai">`, `/iumas`,
  post body text) automatically falls through to **Anuphan**, a Google
  font self-hosted via `@fontsource-variable/anuphan` (`wght.css`,
  imported in `theme.css`). No markup or JS is needed per Thai fragment
  — the browser resolves per-character. The package's variable-font CSS
  ships one `@font-face` per Unicode subset (thai, vietnamese,
  latin-ext, latin, extra), each scoped with its own `unicode-range`. Panton
  covers Basic Latin and Latin-1 and most of Latin Extended-A, so in
  practice the browser fetches the `thai` file for Thai text, and the `extra`
  file for symbols such as the arrows `←` and `→`. It fetches the
  `latin-ext` or `vietnamese` file only for a character that Panton
  lacks (for example a combining mark or a Vietnamese letter); that
  character then renders in Anuphan. See
  [Thai typography](documentation/components/thai-typography.md). Anuphan's variable weight axis covers 100–700, which
  is enough to sit alongside Panton's 400–900 without a mismatch at the
  weights actually used in content (400/700). Anuphan reads visibly
  heavier than Panton at the same numeric weight, so `body` in
  `theme.css` pins Anuphan's `wght` axis to a fixed `300` via
  `font-variation-settings` regardless of the requested weight — a
  no-op for Panton, which is a static (non-variable) font and ignores
  the property.

* **`brand-masthead`** — the site name in `src/components/layout/header/Header.astro`. The selected island sits on the left of two left-aligned lines, `Samui?` and `Samui!`, using outlined Panton Heavy (900) artwork. One SVG image of `header-201906.jpg` spans all three shapes, clipped by a combined vector path; the photograph is never repeated between elements. The only second copy is the hidden easter-egg painting described under Motion, which never shows at the same time as the cut-outs. The island’s even-odd `?!` holes reveal the active page background. The composition uses a 900 × 300 viewBox: the 256-unit symbol is translated by (0, 3) and scaled by 1.2; the normalised 48-unit cap-height first line is scaled by 1.92645 at (294.30657, 45.46975), while the second is scaled by 2 at (294.24, 171.46975). This preserves the visible left edge and aligns the punctuation-dot centres vertically. These direct path positions centre the title against the detailed coastline. The simplified coastline preserves all four extrema, so its bounds match the detailed coastline and no mobile-only vertical word translation is needed. The responsive artwork width is `min(calc(100vw - 32px), 1200px)`, limited to the viewport minus the existing 32px large spacing token. The photograph uses `xMidYMid slice`, covering the combined canvas once. The home link has the two-tone focus indicator with a 4px cream band (filling the 4px outline offset) and the existing medium radius. This deliberately extends the inherited photo-cut masthead without introducing another colour or font.
* **`heading`** — every `h1`–`h6` renders at weight **700** (Panton extra-bold). The global rule sits in `@layer base` in `theme.css`, so a Tailwind weight utility on a heading overrides it normally. Inside `prose`, `prose-headings:font-bold` in `src/utils/prose.ts` sets the same 700 explicitly; without it the typography plugin would render prose `h1` at 800 (a face not registered here) and `h3`/`h4` at 600. The footnote heading keeps its own unlayered 400 rule. Sizes themselves
  come from the `@tailwindcss/typography` plugin's defaults (`prose`
  classes in `src/utils/prose.ts`), not custom-set — don't add
  per-heading `fontSize` overrides here without checking that file.
* **`post-title`** — post titles in list cards and the single-post header.
  Weight 700 (from the global heading rule), uppercase, `text-balance`,
  rendered by `BlogPostTitle.astro`. Size and case separate it from
  article content headings, not weight.
* **`body-md`** — base body copy. 16px / 1.5 line-height, weight 400.
  Inside `prose`, body text uses `card-foreground`; list markers and
  captions use `muted-foreground`; rules and table borders use `border`.
  An unlayered `.prose` rule in `theme.css` maps the typography plugin's
  `--tw-prose-*` variables to these tokens, replacing the cool
  `prose-neutral` greys.
  Paragraphs hyphenate automatically (`lang="de"`), limited by
  `hyphenate-limit-chars: 10 4 4`: only words of 10 or more characters
  break, with at least 4 characters on each side. Browsers do not yet
  support `hyphenate-limit-lines`, so the character limit is what keeps
  narrow screens from stacking long runs of hyphenated lines.
  Prose list items deliberately use half of the
  `@tailwindcss/typography` default vertical item rhythm through
  `src/utils/prose.ts`: direct `<li>` spacing is `0.25em` above and
  below, while the first and last paragraphs inside loose Markdown list
  items keep a reduced `0.625em` edge margin. This keeps separate list
  items distinguishable without reading like a blank paragraph between
  every item.
* **`nav-link`** / **`nav-link-active`** — header navigation
  (`HeaderLink.astro`). Active state keeps the same 400 weight as the
  default link to avoid layout shift and is signaled by the `primary`-colored
  bottom border, not a color change.

* **`sticky-navigation`** — the shared main navigation is a sibling of the scrolling masthead, with `position: sticky`, a zero top offset, and stacking level 40. Its full-width wrapper uses the existing opaque `background` colour and `border-foreground/10` bottom border; the inner navigation retains its current spacing, responsive grid, and `max-w-5xl` width. Content scrolls underneath it. Footer visibility releases the bar back into document flow without animation or a placeholder change; keyboard focus within the bar keeps it sticky until focus leaves. The measured bar height supplies root scroll padding for anchor/focus clearance and adapts to mobile wrapping and viewport changes. Search dropdowns and existing overlays retain their own layers. See [Header navigation](documentation/components/header-navigation.md).

## Layout

* Content max-width: `max-w-4xl`/`max-w-5xl` (Tailwind defaults, 56rem /
  64rem) depending on component — post lists and the page card use
  `4xl`, the header nav uses `5xl`. Not yet unified; see Do's and Don'ts.
* The masthead deliberately spans the viewport outside the narrower article and navigation columns. Its combined photo-cut artwork has 16px on each side and a 1200px maximum width for large displays; the inherited stepped container limits are removed. The composition scales uniformly, keeping the island and both words together.
* Long-form post text (single post page and the featured full-text post on the home page) sits in a centred reading column of `--reading-measure` (65ch, about 650px at 16px) inside the `max-w-4xl` card. The title, metadata, breadcrumbs, taxonomy links, and prose text share this column, so their left edges align; the cover image, post navigation, author bio, and comments stay at full card width. The value is a `ch` length by owner choice. Panton's wide `0` glyph makes `1ch` about 10px, while an average character in post text is about 7px, so a line holds about 90–95 characters, not 65. This is above the common 45–75 character range; it is an accepted trade-off, not an oversight (measured in Chromium on 2026-10-09). Embedded media in the prose (figures, iframes, tables, video embeds, image-only paragraphs) may use the full card width; image blocks shrink to the image and stay centred. See [Prose reading column](documentation/components/prose-reading-column.md). Compact list cards without a cover limit their excerpt to the same `--reading-measure` and centre that column in the card; cards with a cover need no limit because the excerpt column is already narrow.
* Standard horizontal padding is `px-4` (16px), widening to `sm:px-8`
  (32px) on card surfaces at the `sm` breakpoint.
* No custom spacing scale is defined in `theme.css` — Tailwind's default
  spacing scale is used throughout. The `spacing` tokens in this
  document's frontmatter are not a redefinition; they're the small,
  recurring subset (4/8/16/32/40px) that shows up consistently in
  component padding/gaps, recorded so agents don't invent a sixth value
  where one of these already covers it.

<!-- markdownlint-disable-next-line title-case-style -->
## Elevation & depth

There is no elevation system. Site surfaces never use drop shadows: depth and separation come from flat colour contrast (`card` against `background`) and thin 1px `border` lines. Three kinds of `box-shadow` are live, and none of them is elevation:

* **Focus rings.** Tailwind `ring-*` utilities (inputs, pagination, buttons) draw focus indicators with `box-shadow`. These are allowed and expected.
* **Pagefind overlays.** The search dropdown and modal use the `--pf-shadow-sm`/`-md`/`-lg` and `--pf-scroll-shadow` values in `theme.css`, tinted with `card-foreground` (light) or `background` (dark). They separate a floating overlay from the page below it, where a border alone is not enough. Keep them limited to Pagefind.
* **YouTube title legibility.** The lite-YouTube embed gives its title a small `text-shadow` so white text stays readable on any poster frame.

Do not add `shadow-*` utilities to cards, buttons, or other page surfaces.

## Shapes

Single base radius token (`--radius: 0.75rem` = 12px), with two
context-specific reductions for optical balance at different button
heights (`lg`: 10px, `sm`: 8px) rather than a monotonic size scale — this
mirrors shadcn/ui's `calc(var(--radius) - Npx)` convention, which this
codebase's `button.astro` follows directly (it's a shadcn-style
`cva` button). Avatars use `rounded-full`. Nothing in the design uses
sharp (0px) corners.

## Motion

Motion is reserved for feedback and state changes; reading surfaces stay static. There are no motion tokens in `theme.css`; these values are the documented conventions. The global reduced-motion rule in `theme.css` shortens every transition and animation to 0.01ms, so components do not need their own reduced-motion branch unless they run bespoke JavaScript motion.

* **Hover and colour changes** — 150ms `ease-out` on colour, background, and border properties.
* **Navigation hover** — one shared 2px `primary` underline follows the hovered text link over 200ms with the entrance curve and lifts 2px while hovering, then returns to the current page when the pointer leaves the navigation. Hovered link icons scale to 1.15 over 150ms `ease-out` on fine hover pointers. Keyboard focus moves the indicator immediately. Reduced motion removes icon scaling, underline lift, and travel animation. Link hit areas and `aria-current` stay unchanged; without JavaScript, the existing active and hover borders remain.
* **Press feedback** — `active:scale-[0.97]` with a 150ms transform transition on buttons and button-like controls (`buttonVariants`, pagination controls, footnote return links). Compact icon buttons (ThemeToggle, sound toggle, tooltip triggers) use `0.96`.
* **Entrance curve** — `cubic-bezier(0.2, 0, 0, 1)` for elements that enter (footer sound icon swap at 180ms, contact form status).
* **In-page jumps** — links to a target on the same page (homepage jump links, footnotes, skip link) glide with the browser's native smooth scrolling; the browser sets the duration from the distance. Arriving on a page, including at an anchor on another page, stays instant, so the glide always means "same page". Reduced motion makes every jump instant. See [In-page scrolling](documentation/features/in-page-scrolling.md).
* **Back-to-top button** — shows by fading in and rising 8px over 200ms with the entrance curve; hides by fading out and sinking 8px over 150ms `ease-in`. The arrow lifts 2px on hover (fine hover pointers). Reduced motion makes both instant. See [Back-to-top button](#back-to-top-button).
* **Theme toggle cue** — on hover (fine hover pointers only) and keyboard focus, the ThemeToggle icon scales to 1.1 and turns over 200ms with the entrance curve: the sun by 45° (one ray step), the moon by -20°. The icon always shows the action (sun in dark mode, moon in light mode); the cue does not preview the other icon. Reduced motion removes it.
* **Theme switch** — the ThemeToggle paints the new colour scheme over a still snapshot of the old one with a brush stroke (View Transitions API, `src/scripts/theme-swoosh.ts`). The stroke runs from off-screen at the bottom left, curves through about 25% from the top and left, and leaves at the top right (or the mirror image of this); thin bristle streaks and paint droplets follow its edges, and a wobbly wash then spreads from beside the stroke until it covers the viewport. All outlines are smooth curves with a gentle edge wobble, not straight segments. The stroke head travels in the first half with a fast ease-out; the whole switch takes 1450–1900ms. While the paint "dries", the new scheme starts slightly over-saturated, 6% brighter, and hue-shifted by up to ±16°, and settles to its real colours by the end. Every switch is random within these limits: duration, stroke width, curve bend, edge wobble, streaks, droplets, wash origin, tint, and side. The stroke always runs from bottom to top; at random it is mirrored, from the bottom right to the top left. This is longer than other motion on purpose: it is a rare, deliberate action and the surprise is the point. It uses no new colours, only the two existing schemes. Reduced motion, a hidden tab, or a browser without View Transitions switches at once.
* **Masthead painting easter egg** — a quick left-right mouse scrub over the masthead (4 direction changes of at least 30px each within 1s) crossfades the cut-outs and the `Samui?` veil to opacity 0 and the whole painting (750 × 300 viewBox units, centred) to opacity 1 over 700ms with the entrance curve; leaving the masthead reverses it. Mouse only; reduced motion makes it instant. See [Masthead](documentation/components/masthead.md#easter-egg-the-whole-painting).
* **Construction banner** — when it is not dismissed, the yellow bar slides down from above into its already-reserved space over 300ms with the entrance curve, on each full page load; it does not move other content and does not slide again after a client-router swap. Closing collapses the row over 300ms `ease`. A dismissed banner is never rendered. Reduced motion removes both. See [Construction banner](documentation/components/construction-banner.md).
* **Contact form status** — enters over 200ms from `opacity: 0` and a 4px downward offset via `@starting-style`. It has no exit animation.
* **Busy spinner** — while a request runs, the contact form's submit icon becomes Lucide `loader-circle` spinning at 700ms `linear` per turn (faster than Tailwind's 1s `animate-spin`, because a faster spin makes the same wait feel shorter). The disabled button keeps full opacity while busy, so it reads as working, not unavailable.
* **Masthead hover** — on hover (only on devices with a fine hover pointer) and on keyboard focus, the masthead photo scales to 1.04 and moves by (-8, -3) viewBox units behind the fixed letter and island cut-outs, a `primary` layer with `multiply` blending fades to 0.55 opacity to deepen the photo towards dusk, and a `background`-coloured copy of the `Samui?` line fades to 0.35 opacity so `Samui!` reads as the answer. The final exclamation mark in `Samui!` is a separate alpha-mask path and, in the current prototype, grows proportionally from SVG scale 2 to 4.56773 while its centre moves from (737.13293, 219.08187) to (758.2981, 156.6) viewBox units. It spans the combined visible height of both word lines while the question mark fades out and the exclamation takes its space. At the same time, the `Samui?` letters grow from SVG scale 1.92645 to 2, the size of `Samui!`, about their fixed top-left corner: the translation changes from (294.30657, 45.46975) to (294.24, 45.46975), so the left edge stays aligned with the second line and the top edge with the enlarged exclamation, and the line gap shrinks from 31.6 to 28 viewBox units. The `background`-coloured `<use>` veil gets the matching relative transform, because the copy does not match the hover and focus selectors. The `Samui!` letters and the island stay fixed. The visible gap from the final I to the enlarged exclamation dot is 9.7616 viewBox units, matching the U–I gap. When a page loads with the cursor already on the masthead, `data-pointer-over` plays the same response without a pointer movement (see [Masthead](documentation/components/masthead.md#cursor-already-on-the-masthead)). Reduced motion keeps both lines and the exclamation at their resting scale and position and leaves the question mark visible. These effects use 700ms with the entrance curve, in and out. This is longer than the 150ms hover convention on purpose: the masthead is a scene, not a control, and a short drift reads as a twitch. Only `transform` and `opacity` change; CSS `filter` is not used, because Safari does not support it on SVG child elements.
* **Map popups** — MapLibre popup content enters over 150ms from `opacity: 0` and `scale: 0.96` via `@starting-style`, with the entrance curve. `transform-origin` follows MapLibre's `maplibregl-popup-anchor-*` class so the popup grows out of its marker. Closing stays instant.
* **Life-timeline camera** — the `/timeline/` map's `zoom-out-in` transition runs three visible steps (zoom out, move, zoom in) in 4000ms by default, shared by the amount of change, each at least 300ms; the zoom-in uses MapLibre `flyTo()` so the target converges without swinging. Reduced motion jumps straight to the target. See [Zoom-out-in transitions](documentation/features/life-timeline.md#zoom-out-in-transitions).
* **Life-timeline marker effects** — the `/timeline/` map's marker styles may blink (one soft dip to 0.15 opacity per second, four times), flicker (four irregular opacity dips over 2.4s), fade in (2.4s from `opacity: 0` and `scale: 0.6` with the entrance curve), or pulse (a ring grows to scale 2 and fades over 1s, three times). Every effect is finite, ends in the resting state within about four seconds (WCAG 2.2.2), dips at most three times per second (WCAG 2.3.1), and changes only `opacity` and `scale`. Reduced motion shows the resting state at once. The older endless ping of the present-day finale marker is unchanged. See [Life-timeline marker styles](#life-timeline-marker-styles).

Do not stagger list items, reveal blog cards on scroll, or animate the height of disclosures; these surfaces are used often and motion would slow every visit.

### Focus indicator

Every keyboard focus uses one two-tone indicator: a 2px `ring-contrast` cream band directly around the element (drawn with `box-shadow`) and a 2px `ring` coral outline outside it (`outline-offset: 2px`). On any surface, one of the two tones keeps at least 3:1 (WCAG 1.4.11): cream is 15:1 on the maroon page, and coral is 4.65:1 or better on the cream cards and the light page. The coral ring alone would be only 3.25:1 on maroon.

* `:focus-visible` gets the indicator by default from `@layer base` in `theme.css`, so plain links and controls need no classes.
* Components that also manage other focus styles use the `focus-visible:focus-ring` utility (`@utility focus-ring` in `theme.css`). Do not rebuild it from `ring-2`/`ring-offset-*` utilities, and do not add `outline-none` without replacing the indicator.
* Bespoke CSS (masthead, footnotes, Pagefind inputs) repeats the same outline plus `box-shadow` pair. A larger outline offset gets a matching larger cream band, so the two tones always touch.
* The construction banner keeps its own `currentColor` outline as part of its deliberate off-palette styling.

## Components

### Footer build byline

The signature "Auf Samui entwickelt." inherits the footer's 14px `body-sm` text and `foreground/70` colour. A decorative Lucide palm and Simple Icons GitHub logo use the existing 16px icon size and `currentColor`. The version uses weight 600 (`font-semibold`); the seven-character commit hash deliberately uses the system monospace stack (`font-mono`) for source identifiers. A middle dot separates the tagline from the build details, and a slash separates version and hash when the hash is available. The line uses the existing 12px top spacing (`mt-3`), 6px horizontal gap (`gap-x-1.5`), and 4px wrapping gap (`gap-y-1`). The version/hash group stays together while the overall line wraps naturally. Links use `link` on hover, an underline, and the shared two-tone focus indicator. There are no badges, surfaces, borders, or added motion. See [Footer](documentation/components/footer.md#build-byline) for build provenance and fallback rules.

### Back-to-top button

A floating 44px square in the bottom-right corner (16px inset, 32px from `sm`, inside the safe area) with the base radius. It inverts the page colours: `foreground` fill, `background` icon, and a 2px `background` border. Content alternates between `background` and `card`; the fill contrasts with `background` and the border with `card`, so the edge stays visible on both without a shadow. This border is the documented way to separate a floating control from the page; do not add a `box-shadow`. Hover uses the `primary` fill with `primary-foreground`. It stays at `z-index: 30`, below the sticky navigation and tooltips. On touch devices it shows only while the visitor scrolls up or near the end of the page, so it does not cover text while reading. From a section marked with `data-back-to-top-start` (the homepage's "Weitere aktuelle Beiträge") downwards it always shows. See [Back-to-top button](documentation/components/back-to-top.md).

### Homepage reading and discovery

The homepage retains its full lead article and comments, followed by ten recent previews and a mixed discovery area. A compact, right-aligned page navigation row uses the existing 14px navigation text, 44px link targets, 16px horizontal separation, and standard focus ring. It links to the recent-post and discovery headings. Those headings use the existing bold 24px size, with 40px above their sections and 16px below the heading. The lead header keeps title, metadata, and relevant taxonomy links, but omits the article-page breadcrumb and redundant separator; title-to-body grouping uses the existing 16px spacing.

`Und sonst?` sits on the page background rather than inside another cream card. Its three groups use bold 18px headings, 16px copy, 32px gaps, and 44px text-link targets. Links use the page foreground, primary-colour underlines, the standard focus ring, and primary-colour hover text. Groups stack below `md` and form three columns above it. This is an editorial set of text links, with no icons, nested cards, shadows, or new colour tokens. The content stays inside the existing `max-w-4xl` width with 16px side padding.

In dark mode, page content and wayfinding (including breadcrumbs, archive navigation, titles, and descriptions) must sit inside a content card or another documented content surface. The dark page background is the surrounding canvas, not a reading surface.

The homepage pattern above is a bounded exception for its short editorial wayfinding: the two page-jump links, the recent-post section heading, and the six discovery links with their brief descriptions may use the page foreground directly on the plum background. This keeps the reading-to-browsing transitions distinct from article cards without adding another set of containers. It does not extend to article prose, long introductions, archive overviews, or other page content; those retain their documented reading surfaces.

### Archive statistics

The chronological archive statistics use the existing 24px `heading-lg` size for counts, 20px `heading-md` for complete dates, and 14px `body-sm` for labels. Values stay on one line. Below `md` (768px), the two counts share a row and each date spans its own row. From `md`, the columns use a 1:1:2:2 ratio, giving each date twice the space of a count. The existing 16px gap, border colours, and vertical spacing remain in use. See [Archive browsing](documentation/features/archiv.md#statistics-layout).

### Event archive and overview

Event detail pages put the breadcrumbs, archive navigation, title, description, and sourced Markdown overview inside the standard cream card, using `card-foreground` for the introduction and the existing 65ch reading measure for both header and prose. Archive navigation spans the card's full inner width, with 32px below it before the reading column begins. The title uses the existing 24px `heading-lg` size; title-to-description spacing is 16px, and the optional overview follows after 32px. Breadcrumbs span the card's inner width and have 16px below them before archive navigation. Related post cards follow below the overview card.

The event archive uses a static, single-rail version of the IUMAS timeline pattern. The continuous decorative rail is 2px wide at an 8px inline offset and uses `link` at 40% opacity. Each year group has a 16px circular `link` marker with a 2px `card` border, 32px of inline space for its content, and 32px between groups. Year headings use 24px `heading-lg` with 16px below. Event links use 18px `heading-sm`, weight 700, and the permanent underline and hover treatment of body links; descriptions use the existing 14px `body-sm` size and `muted-foreground`. Events within a year have 16px between them. Native ordered and unordered lists carry the structure; the rail and markers are hidden from assistive technology. The same layout applies at mobile widths and introduces no animation or new colour tokens.

### Post footnotes

Generated Markdown footnotes use a separate "Fußnoten" section with 32px of space above it. The regular-weight, 16px heading is led by a decorative "Fuß-Noten" pun: the installed Lucide `footprints`, `clef-treble`, `eighth-note`, and `half-note` icons, in that order, at 16px high with 2px between them. The music icons use horizontally cropped viewBoxes (treble clef: `6 0 12 24`, eighth note: `4 0 16 24`, half note: `7 0 10 24`) and proportional widths to remove unused canvas while preserving their geometry and stroke scale. They use the `link` colour and are hidden from assistive technology. An 8px gap separates them from the text, and 16px of space follows the heading. The accessible heading name stays "Fußnoten". Footnote copy uses the existing 14px navigation size at a 1.5 line height, with `muted-foreground` text, `link` links, and numbered list markers. Return links use the installed Lucide `corner-left-up` SVG at 16px in a 24px inline target, with a German accessible label. They reuse the button's ghost treatment: no resting fill or border, an `accent` hover/focus fill with `accent-foreground` text, the small 8px radius, 150ms colour/background/transform transitions, and a 0.97 active scale. The global reduced-motion rule disables prolonged transitions. Reference and return links use the two-tone focus indicator. This pattern uses the existing card surface, colour tokens, and spacing scale, without a new panel or shadow.

* **Button** (`src/components/ui/button.astro`) — `cva`-based, variants
  `default` / `secondary` / `outline` / `ghost` / `link`, sizes
  `default` / `sm` / `lg`. See the `components.button-*` tokens above for
  the concrete color/radius/padding mapping per variant and size.
* **Body links** (`proseClasses` in `src/utils/prose.ts`, and the author bio in `BlogPost.astro`) — `link` colour with a permanent 1px underline in `link` at 40% opacity, offset 2px. On hover the underline turns full `link` colour over 150ms. The underline is required, not decoration: `link` against the prose body text is below 3:1 in both modes, so colour alone does not identify a link (WCAG 1.4.1). Footnote return links keep their own icon-button treatment without an underline.
* **Badge** (`src/components/ui/badge.astro`) — shadcn-style `cva`
  component for compact labels and tag links. Tags use the `muted`
  variant, matching the author-bio surface color so the badges stay quieter
  on the cream card surface, with uppercase labels supplied by
  `ThemaBadges.astro`; `outline`, `ghost`, and `link` variants reuse
  existing `border`, `accent`, and `link` tokens. All variants use 14px
  text with a 24px minimum height (`min-h-6`).
* **Tooltip** (`src/components/ui/tooltip.astro`) — reusable hover/focus
  disclosure for compact help text. Tooltip content is fixed-positioned so it
  is not clipped by card overflow, opens below the trigger, centers to the
  trigger when space allows, and clamps to the viewport with a small arrow still
  pointing back to the trigger. The surface uses `muted`, `card-foreground`,
  `border`, and the standard small radius calculation.
* **BlogPostTitle** (`src/components/BlogPostTitle.astro`) — shared post
  title component for list cards and single-post pages. It always renders
  uppercase at weight 700 (global heading rule), supports `h1`/`h2`, and offers default
  (`text-3xl sm:text-4xl`) and compact (`text-2xl`) sizes. Linked titles
  use `link` colour and show a 2px underline on hover and on keyboard
  focus within the card; the colour does not change.
* **BlogPostMeta** (`src/components/BlogPostMeta.astro`) — shared metadata
  row beneath post titles. It includes a clock with estimated full-post reading time after the published date, plus `+ Video` when applicable, using the existing metadata typography, icon size, colour, and spacing. Metadata groups can wrap on narrow screens. It owns published/updated dates and optional tag
  badges. The published date appears inline with a `CalendarDays` icon; when an
  updated date exists, a `CalendarCheck` icon follows it and reveals the
  "Aktualisiert" timestamp via the shared `Tooltip` component. On digital
  relic post pages, a 16px `MoundShovel` icon in the same muted colour and 24px
  hit area follows as a link to the relic notice, with the same tooltip. The date
  line is a centered flex row so both icons and date text share the same visual
  middle. The row stacks left-aligned date and tags on small screens, then
  places dates on the left and tag badges on the right from the `sm` breakpoint
  upward. The date never wraps; when space is short, the badges wrap onto
  further right-aligned lines instead.
* **Card** — not a dedicated component file; the pattern (`bg-card`,
  `text-card-foreground`, `rounded-(--radius)`, `px-4 py-8 sm:px-8`) is
  repeated inline in `BlogList.astro`, `PageLayout.astro`, and
  `BlogPost.astro`. Page-level cards carry `border border-border
  dark:border-transparent`: in light mode `card` (#fffaf0) against
  `background` (#f8f3e6) is only 1.06:1, so the 1px border is what gives
  the content column its edge; in dark mode the card already stands out
  at 15:1 and the border stays invisible, as before. Blog-list summary
  cards darken the border on hover/focus in light mode
  (`muted-foreground/40`) and keep the earlier `border/60` hover outline
  in dark mode. A shared `Card.astro` would be a reasonable future
  extraction but does not exist yet — don't assume one when reading
  those files.
* **HeaderLink** (`src/components/HeaderLink.astro`) — nav links with a
  Lucide icon plus text label, spaced inline with a 2px transparent
  bottom border that turns `primary`-colored when active or when hovered on
  hover-capable pointer devices.
* **ThemeToggle** (`src/components/ThemeToggle.astro`) — header icon
  button for switching between light and dark themes. It uses a fixed
  44px hit area (`size-11`), `rounded-(--radius)`, the existing
  `accent` hover fill, and Morphicons' Astro custom element to morph
  between Lucide `Sun`/`Moon` icon data while honoring the user's
  reduced-motion preference.
* **Giscus comments** (`src/components/Giscus.astro` plus
  `public/assets/styles/giscus-samui-light.css` and
  `public/assets/styles/giscus-samui-dark.css`) — the iframe cannot
  inherit runtime CSS variables from the page, so the custom Giscus
  themes pin the equivalent DESIGN.md colors inside Primer's variable
  names. Light mode uses `card` `#fffaf0`, `foreground` `#2b2929`,
  `muted` `#eee4d2`, `border` `#d7c9b1`, and light `primary`/`link`
  coral values. Dark mode keeps the site's surrounding dark page but
  renders the comments on the dark-theme `card` surface `#f1ecd8`,
  with `card-foreground` `#2b2929`, `muted` `#e5dfc7`, `border`
  `#d9d3ba`, and dark `primary` `#ec7263`. Both theme files load the
  same Panton 400/600 faces as the site and keep the comment form below
  the timeline header, matching the current Giscus layout preference.
* **Map surfaces** (`src/components/ui/map.tsx` and
  `src/components/ContactMap.tsx`) — mapcn-style MapLibre controls,
  markers, and popups adapted to this site's existing tokens. The map
  frame uses `border`, `muted`, and `rounded-(--radius)` like other
  framed tools; the marker uses `primary` with a `card` border and
  `primary-foreground` center dot; popups use `card`,
  `card-foreground`, `border`, and the small radius calculation. No new
  map-specific colors, radii, or shadows are introduced.
* **Masthead** (`src/components/Header.astro`) — see Typography and
  Layout above; the site's one genuinely bespoke, non-utility-driven
  component.
* **ConstructionBanner** (`src/components/layout/header/ConstructionBanner.astro`) —
  intentionally *not* on the theme palette: always `#ffd400` (yellow)
  background with black text and hazard stripes, in both themes and
  regardless of the OS colour-scheme preference. This is a
  deliberate visual break from the rest of the site (an "under
  construction" notice should look like one), not an oversight.
* **Notice** (`src/components/Notice.astro`, plus the `<dnb-notice>`
  plain-Markdown equivalent — see documentation/notices.md) — editorial
  annotation asides (historical context, corrections, legal disclaimers,
  warnings). Reuses the `muted`/`border`/`card-foreground` tokens already
  used by tag badges and the author-bio surface rather than introducing a
  semantic red/yellow/blue palette; `legal`/`warning` variants get
  `border-primary/40` as their only colour differentiator, everything else
  stays on the plain `border` token. `not-prose`, no `box-shadow`.
* **Contact form status** (`src/components/features/contact/ContactForm.astro`)
  — follows the Notice split instead of a success/error palette: success
  keeps the plain `border` token with a Lucide `circle-check` icon in
  `muted-foreground`; error gets `border-primary/40` with a `circle-alert`
  icon in `link`. The icon tells the two apart as well, so the result is
  not shown by colour alone. Both sit on the `muted` surface. No success
  (green) token exists, and none is added for this.

<!-- markdownlint-disable-next-line title-case-style -->
### Life-timeline marker styles

The `/timeline/` map draws its markers from named styles in `src/config/life-timeline-markers.ts`; timeline data picks one by slug (`locations[].marker`). A style combines four building blocks, and only these: adding a tone, size, icon, or effect is a design change that updates this section first.

| Building block | Values |
| --- | --- |
| Tone | `primary` (coral fill, `primary-foreground` centre and icon), `muted` (`muted-foreground` at 70% for dots, full strength behind icons, `card` icon), `secondary` (maroon fill, `secondary-foreground` centre and icon), `card` (parchment fill, `primary` border, centre, and icon). All other tones use a 2px `card` border. |
| Size | `sm` 12px, `md` 16px (default), `lg` 24px dots. A marker with an icon is always a 28px disc with a 16px Lucide icon at stroke width 2.25. |
| Icon | Lucide `baby`, `briefcase`, `camera`, `flag`, `graduation-cap`, `heart`, `house`, `plane`, `circle-question-mark`, `star`. |
| Effect | `none`, `pulse`, `blink`, `flicker`, `fade-in`; see Motion. |

Without a style, a marker keeps its earlier look: a 16px `primary` dot with a 6px `primary-foreground` centre, `muted` for the `context` role, and the endless ping on the present-day finale. A style overrides only the parts it sets. Every marker sits in a 32px button that carries the accessible name, so icons and effects are decorative and never the only carrier of information.

### Author block life bar

The article author block ends with a proportional life bar (`src/components/content/SamuiLifeBar.astro`): a 10px fully rounded track in `muted`, with segments for the days before Samui (`muted-foreground` at 40%), the days still needed for a Samui majority (`primary` at 40%), and the days on Samui (`primary`). A 1px `card-foreground` line at 50% opacity marks the halfway point. The labels below use the 12px `label-xs` size in `muted-foreground`, with the Samui values in `card-foreground`.

On single post pages, a Lucide `scan-square` icon marks the post's date on the bar: 20px, stroke width 2.5, in `card-foreground`, centred on the date. Its corner brackets frame the track like a viewfinder, and the inner square sits on it; for the newest posts it reaches a little past the end of the track. A caption below the labels names the day ("Dieser Beitrag entstand an Tag 7.612 auf Samui."), in the same 12px `label-xs` size and `muted-foreground` colour as the other captions of the bar, led by a 14px copy of the icon in `card-foreground` as its legend key. This is a documented exception to the rule against 12px sentences: the owner chose visual consistency with the other life-bar captions, which are short, single-line, data-like sentences. The bar is decorative (`aria-hidden`); the caption carries the information. No new colour, size, or radius token is involved.

## Do's and don'ts

* **Do** treat the live site
  ([https://samui-samui.de](https://samui-samui.de)) as the source of
  truth when a token's exact value is ambiguous from code alone — several
  values here (masthead breakpoints, the dark-mode `#e2e2b6` tagline
  color) were recovered by diffing the deployed theme's compiled CSS,
  not from any design file.
* **Do** update this document in the same commit/PR whenever a token in
  `theme.css`, `Header.astro`'s masthead styles, or `button.astro`'s
  `cva` config changes. A stale DESIGN.md is worse than none.
* **Do** keep dark mode as the first-visit and no-JavaScript fallback
  unless deliberately changing the migrated site's default visual
  identity.
* **Don't** invent a spacing or radius scale beyond what's listed here
  without checking actual usage first (`grep -rn "rounded-\|gap-\|px-\|py-" src`)
  — this document favors recording what's real over prescribing what's
  ideal.
* **Don't** replace the dark masthead tagline value (`#e2e2b6`) with the
  `muted` token — they're visually close but not equal, and `#e2e2b6`
  is the one that matches the live site.
* **Don't** add `box-shadow` / elevation utilities to page surfaces; this
  design is intentionally flat. Focus rings and the Pagefind overlay
  shadows are the documented exceptions (see Elevation & depth).
* **Don't** use `primary` as a text colour on `card`. Dark `primary`
  (`#ec7263`) was chosen for the maroon page background; on the cream dark
  card it is 2.48:1 and fails WCAG AA even for large text. Use `link` for
  accent text on cards, or `card-foreground` on a `primary`-tinted fill.
  `primary` remains valid as a fill (buttons, active pagination, month
  dots) and as text on `background`.
* **Don't** change a heading's weight without a reason recorded here —
  700 is the site-wide heading weight. Weight utilities on headings work
  (the global rule is in `@layer base`), so a deliberate exception is a
  class, not a new unlayered rule.

## Island logo kit

The selected identity direction is "Island voice", revision A: a simplified Koh Samui silhouette containing negative-space Panton Heavy `?!`. The punctuation retains revision A’s leftward optical centre at x = 116.25 and y = 124 on the 256-unit symbol canvas, at a uniform visible height of 96 units. The delivery kit under `src/assets/brand/samui/` uses the existing dark `primary` coral, `background` plum, and `foreground` cream; pale surfaces use plum or the existing light `primary` dark coral. Horizontal and stacked lockups use the actual self-hosted Panton Heavy font at weight 900, outlined from a 192 px source size, with normal font features and variation settings. The website font stack remains `Panton, "Anuphan Variable", ui-sans-serif, system-ui, sans-serif`. At 32 px and below, use the island silhouette alone, without punctuation or wordmark. The selected artwork replaces the earlier custom geometric wordmark; the three studies remain as historical comparisons. No website palette or masthead token changes are introduced. See [Logo kit](documentation/components/logo-kit.md) for files, clear space, minimum sizes, provenance, and regeneration.

The square symbol canvas is 256 units. The full coastline retains 50 vertices, and the island-only small cut retains 20. Preserve the geographic orientation and its organic angles; do not snap coastline vertices to typographic angle grids. Clear space is 32 symbol units, rounding the Panton exclamation’s approximately 31-unit stem width upwards. All colour cuts preserve the same undistorted Panton punctuation geometry; the earlier hand-drawn counters and dots are superseded. The standalone favicon uses only the island, with a punctuation-only alternative; never combine both at 16–32 px. App icon tiles reuse the existing 12 px medium radius on a 256-unit export canvas. The website serves this set: the island-only SVG favicon in the light-mode `primary` (`#b8402f`), switching to the dark-mode `primary` (`#ec7263`) under `prefers-color-scheme: dark`, and the full-symbol Apple touch and app icons on the `background` plum tile. See [Logo kit](documentation/components/logo-kit.md#website-integration). These asset construction rules do not change component spacing or radius tokens.

The presentation is flat and uses existing brand colours. Its six contexts are illustrative applications, not implemented website changes. The coastline is derived from a committed OpenStreetMap snapshot under ODbL 1.0, replacing the untraceable supplied SVG in [#1749](https://github.com/davidsneighbour/samui-samui.de/issues/1749). See [Logo coastline](documentation/components/logo-coastline.md) for source data, projection, regeneration, and attribution. The shared footer carries a visible linked coastline credit using its existing text size, spacing, colours, and link treatment.

The masthead uses the full documented OSM coastline at viewport widths of 768px and above, and the simplified 50-vertex contour below 768px. Both cuts use the same selected punctuation geometry, canvas, and scale. CSS selects the visible island mask path; one photograph covers the composition in either case. The tagline is constrained to the same responsive width and can wrap on narrow screens. Its responsive size is `clamp(0.875rem, 0.6rem + 1.4vw, 1.75rem)`, using the existing 14px navigation size as the minimum and 28px post-title size as the maximum.

The visible island-to-wordmark gap is approximately 25.98 viewBox units with the documented OSM contour. The word positions and single continuous photo crop retain the approved composition. The 1200px maximum width limits enlargement of the source photograph.

The decorative divider is one SVG containing a continuous horizontal line and two mirrored flourishes. All strokes use the same primary colour and 1.5px thickness. Nested ornament viewports retain the existing 48 × 20 proportions and clamp(3rem, 14vw, 9rem) width. Background-coloured rectangles hide the continuous line beneath the curls; the ornament strokes draw over them. This removes the CSS/SVG rendering boundary and keeps the line continuous through responsive desktop sizing. No JavaScript or external assets are required.

The masthead has no outer top padding, and the divider/tagline wrapper has no top margin or top padding at any viewport width. The SVG canvas provides the vertical clear space around the artwork. Horizontal padding and the wrapper’s bottom padding remain unchanged, preserving the SVG canvas, island proportions, word positions, and photograph crop.

The masthead viewBox starts at x = -43.23906 while retaining its 900 × 300 size. This balances the empty horizontal margins around the visible island-and-title block, aligning its centre with the decorative divider and tagline without resizing the artwork, changing the internal gaps, or moving the image relative to its mask shapes.

## Social images

The images for link previews and Instagram (`src/templates/social-images/`) are small versions of a page in the dark theme. Like the site, they are flat: no shadows, no gradients, and no text on top of a photograph.

* **Ground and card.** The ground is `background`. The title stands on a `card` surface with a 24px radius, which is `md` (12px) at double size, because previews usually show the image at half size or less.
* **Title.** Like `post-title`: Panton 700, uppercase, centred, balanced lines, in `link`. `primary` is not used for text on the card. The date and the author below it are Panton 400 in `muted-foreground`.
* **Masthead.** Every image shows the masthead artwork: the island and the two title lines cut out of one continuous painting, with the simplified coastline. It is a small signature in the 1200 × 630 images and has full width in the Instagram and default images, where the divider with its two flourishes follows in `primary`.
* **Cover.** An image cover is part of the card, as on a post page. It fills the right side of the link preview and the top of the Instagram image. A post without an image cover has only the title on the card.
* **Default and portrait.** The default image is the masthead with the tagline in `masthead-tagline`. The portrait of `/ueber-mich/` is a full circle with a `border` line.

The images are fixed-size JPEG files, so their font sizes are not part of the type scale. See [Social images](documentation/features/social-images.md).

## Static editorial maps

Static article maps are local generated illustrations, with a fixed cartographic style in `src/utils/static-maps/style.ts`. Water reuses dark/default `muted` (#e5dfc7), land and label backgrounds reuse `card` (#f1ecd8), coastlines reuse `muted-foreground` (#6b6250), labels reuse `card-foreground` (#2b2929), and route lines and place markers reuse `link` (#b8402f). The image palette stays fixed across reader themes because the article asset is immutable. Parchment margins preserve the exact geographic bounds when frame and image aspect ratios differ.

At the source image size, coastlines use a 1px stroke, routes a 3px stroke, and place markers a 6px radius with a 2px parchment outline. Labels use the existing 20px heading-md size at regular weight, Panton for Latin text, and packaged Anuphan for Thai text. Label gaps use the 16px spacing token; label backgrounds use 4px padding and radius. Route anchors have no visible marker or label when configured as hidden. This controlled illustration vocabulary is not configurable through per-post colours or CSS. Automatic HTML attribution uses the existing figure caption typography and layout, while the existing wide-media rule releases figures from the text column. See [Static article maps](documentation/features/static-maps.md) for generation and placement.

## Currency hints

Explicit currency amounts retain their surrounding prose colour and typography. Once a usable reference rate is available, their shared tooltip trigger gains a dotted underline with a 0.2em underline offset, retaining the normal browser cursor. This inline hint uses the existing tooltip surface and focus ring, with no new colour, spacing, radius, or font token. Before enhancement, the amount is plain readable text. Currency tooltip content has two lines at the existing shared tooltip typography: the approximate converted amount, followed by `EZB-Referenzkurs vom …` with the actual API/cache reference date. Use the reference date rather than an assumed "today" or the fetch date, including stale-cache fallback.

## Content tooltip placement

Tooltips in content MUST prefer the space above their trigger. When there is insufficient space above and sufficient space below, the shared controller MUST open below instead. It clamps the surface within the viewport when neither side fits. Top placement is the shared component default; a deliberate bottom preference may be specified for other surfaces. The arrow follows the resolved placement, including fallback. Currency hints follow this rule.

## Historical currency comparison

Historical-only hints retain the existing two-line tooltip, with `damals ≈ …` as the primary conversion. Explicit comparison mode uses a read-only popover with the shared tooltip surface, colours, 12px typography, small radius, padding, arrow, focus ring, and top-placement rule. The stored value appears under "Damals" immediately; "Heute" appears only when a usable current reference rate exists. Each side shows its actual ECB reference date. Two columns use the existing 16px spacing token (`gap-4`), with one column while only the historical rate is available. The shared 18rem/viewport width cap still applies, and dates wrap within their column. Native popover positioning resets only browser margin and opposite insets; it introduces no new palette, shadow, radius, or spacing token. The standard browser cursor remains unchanged.

Approximate conversions use `≈`. Comparison columns show only their actual reference dates, with one centred `EZB-Referenzkurs` footer in the existing `muted-foreground` colour and `mt-1` spacing. Native popovers use visible overflow so the shared arrow does not create a browser scrollbar. The source is readable without a second interaction.

Each comparison column places its label and value on the same line (`Damals ≈ …`, `Heute ≈ …`), with its reference date directly below.

### Kleingedrucktes introduction

All Kleingedrucktes pages place a shared, initially visible editorial note after the page title and before the page-specific content. The existing Notice component supplies the muted surface, standard border and radius, decorative conversation icon, and labelled static aside. For this long introduction only, the body uses the existing 16px body-md size and card-foreground colour, the title uses the existing bold 20px heading-md size, and paragraph gaps are 16px. A 32px gap separates the panel from the page-specific content. No new colour, radius, spacing, or typography token is introduced, and other notices keep their compact presentation. The standard notice × button sits at the top-right with 12px top and 16px right insets; 32px of title padding reserves its space while long paragraphs retain their reading width. It closes the introduction; a local-storage preference applies the dismissal across this section and removes the panel gap. The page-specific content stays visible. See [Kleingedrucktes introduction](documentation/components/legal-page-introduction.md).

## Digital relic notice

The digital relic notice uses the existing muted surface, card foreground, and radius, with a 1px `primary` border at 60% opacity (`border border-primary/60`). The subdued coral border separates the editorial note from the article without introducing a warning colour or a new token. The notice follows the post content and surviving media.

### Living footer horizon

The original Garuda and divider remain the full-width footer image. Decorative, hand-drawn SVG silhouettes sit on its line (53.4% of the image height): a palm cluster on the left, and a long-tail boat with waves on the right. A plumeria and a small bird add detail from 640px upwards; the centre stays clear for Garuda. Artwork uses `foreground` at 45% opacity in both themes. Its height scales from 48px to 96px with the viewport; flowers use 32px and the bird 24px, lifted by 32px. Side groups sit 6% from each edge, and small details sit 30% from each edge. These percentages align illustration geometry rather than UI spacing.

On the first viewport entry per page, the motifs fade and rise 8px over 700ms with the existing entrance curve, followed by one 3s palm sway and boat rock (2° then -1°). All motion ends within 3.7s. Reduced motion shows the resting composition. Without JavaScript or IntersectionObserver, the static artwork stays visible. The decoration adds no focus targets, copy, external requests, or dependencies.

### Information timeline

The Infothek timeline uses the same cream reading surface, persistent rails, explicit labels, and existing `--iumas-*` colours as iumas. It introduces no colour or typography tokens. Regular terms use `--iumas-title`, acting service uses `--iumas-logo`, and military leadership uses `--iumas-image`; dashed and dotted connectors plus written status labels distinguish them without colour. A day-proportional axis is independent of fixed 240 × 256px cards. Cards alternate between two fixed rows above and below, with 16px packing gaps; collisions move cards horizontally without changing dates. The 144px horizontal inset reserves half a card plus axis label space. These dimensions are timeline geometry, not site-wide spacing tokens.

Cards use the standard medium radius, 16px padding, 18px names, 14px metadata, Thai names, and life years, and a 12px short number label. Thai names use the existing Anuphan fallback, a 1.5 line height, and `lang="th"`; the taller card reserves room for Thai marks and historical titles. Portraits occupy 64 × 80px on cards and 96 × 120px in details, with the existing 8px small radius. The existing muted foreground gives connectors and card outlines sufficient contrast on the reading surface. Hover and keyboard focus highlight the person, all of their terms, and their connectors without moving content. The optional family layer adds a dashed link-colour outline. Party labels replace the status line when enabled; full labels remain available in the details and list. Controls and numbered links have 44px minimum targets. The native modal uses a cream surface, medium radius, 32px padding, and an 85dvh height limit; below 640px it is a bottom sheet with 16px padding and safe-area clearance. The backdrop uses the page background at 80% opacity. Horizontal movement is explicit and respects reduced motion. The complete list remains available without JavaScript and is the print representation. A single numbered pagination row places "Erster PM" and "Aktueller PM" around a five-number window, first/last numbers, and ellipses; the selected number uses the accent fill, foreground border, and 700 weight. Search sits above the axis within the reading measure, with 32px separation above and 16px below. Desktop results form a scrolling panel capped at 50dvh, hidden until searching or explicitly opened; mobile results have no height cap. Compact results use 64 × 80px portraits, 16px block padding, and existing 24px names. Search and list toggles wrap vertically below 640px. Modal previous/next controls share a persistent header, with an announced range below it; on mobile these controls occupy their own row.

### Wide page shell

The opt-in `wide-layout: true` frontmatter variant uses a full available-width main container below `xl` (1280px) and 90% viewport width from `xl`. The standard 16px page padding, cream article surface, medium radius, and responsive article padding remain. The default shell keeps `max-w-4xl`. This variant gives horizontal diagrams more room; introductions, source notes, lists, and normal post prose retain the existing `--reading-measure`. It introduces no new colour or type tokens. See [Wide page layout](documentation/components/page-layout.md).

### Thai cinema player

The TV cabinet uses the secondary surface, rounded panel corners and a standard elevation shadow. A plain black inset holds the full iframe and its native controls. A small primary-colour mark on the cabinet is decorative and carries no playback status. The programme and editorial notes use the regular information-page layout.
