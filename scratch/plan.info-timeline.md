# Thailand prime minister timeline

## Agreed scope

Create `/info/` (provisional editorial label: Infothek) and `/info/premierminister-thailands/` with German public copy. Do not deploy. The source discussion was read on 30 November 2026; its mock data is illustrative, not evidence.

## Implementation plan

1. Inspect repository instructions, DESIGN.md, iumas, and the existing people collection before implementation. Keep existing canonical `personen` identifiers (the former leute concept), including spelling differences such as `prayuth-chan-ocha`.
2. Research Wikipedia's complete chronology and authoritative Thai government sources. Store an explicit checked-through date, official person numbers, separate non-consecutive terms, acting appointments, and military/interim leadership. Avoid claiming that family membership applies to most recent premiers without a defined denominator.
3. Store editorial YAML, validate it with Zod, and reject invalid dates, references, numbering, relationships, and term ordering. Keep biography, terms, party history, sources, portrait attribution, and stable integration identifiers separate.
4. Use a reusable day-proportional layout with fixed-width alternating cards, collision-aware placement, orthogonal SVG connectors, and a separate mathematically accurate term layer. Add explicit zoom, numbered and decade navigation, first/latest shortcuts, hover/focus highlighting, mobile tap details, a keyboard-accessible dialog, and a searchable printable list that also works without JavaScript.
5. Use local Commons portraits only after checking their file-page author and licence. Preserve attribution links. Add optional party and documented family layers without treating political allies as relatives.
6. Add focused data/layout tests, run repository checks and build, inspect desktop/mobile behaviour, document architecture and limitations, and update this plan with results.
7. Commit completed work with the required issue reference. No push or deployment is authorised.

## Initial findings

- The working tree was clean at task start.
- The current site is static Astro 7 with TypeScript, YAML, Zod, and Vitest already available; no new timeline dependency is needed.
- People are now `personen`, not a collection named `leute`.
- Iumas uses persistent rails, explicit textual labels, and theme-owned colours; reuse this visual language rather than its vertical layout.

## Results and limitations

Implementation is complete. The detailed decisions, verification results, and source limitations are recorded below.

## Decisions during implementation

- Keep Infothek out of the main navigation, as requested on 30 November 2026. The new routes remain addressable by URL and are included in normal static builds; they are not hidden from search or the sitemap. No deployment was requested or performed.
- Add the opt-in boolean frontmatter field `wide-layout`, defaulting to false. The timeline enables it: full available width below 1280px and 90% of the viewport above that breakpoint. Explanations and biographies retain the existing reading measure. PageLayout and BlogPost share the layout helper; existing pages retain their exact default container classes.
- Visual inspection rejected the first multi-lane packing because it left large empty areas on mobile. Use two fixed rows instead. Collision avoidance shifts cards horizontally, while the day-accurate bars stay fixed. Dense periods can therefore have long orthogonal connectors, especially at the lowest zoom.
- Cards show portrait, official number where applicable, name, life years, status, and period. The party layer replaces the status line with a party annotation; complete status and party information always remain in the list and details. Detailed full life dates, sources, and portrait attribution appear in both.
- No new dependencies were added. The timeline has a reusable range-layout utility, Astro rendering, and a custom element with per-instance lifecycle cleanup.

## Completed implementation

- German `/info/` index and `/info/premierminister-thailands/` page.
- Validated editorial YAML with 43 people, all 32 official PM numbers, 59 service periods, returning terms, acting service, military leadership, and explicit interim-government notes.
- Verified Wikimedia Commons extended metadata for all 43 local portraits, including separate required attribution fields. Restored Anand's attribution from the file's licence section and included the European Union credit required for Meechai's portrait.
- Date-proportional SVG ranges and orthogonal connectors, fixed 240 × 256px alternating cards, explicit zoom, numbered navigation, decade selection, first/latest shortcuts, and grouped hover/focus highlighting.
- Native accessible detail dialog, mobile bottom sheet, searchable list, no-JavaScript list and navigation fallbacks, print list, and reduced-motion scrolling.
- Optional party annotations and a sourced family layer for Thaksin, Yingluck, Somchai, and Paetongtarn. No unsupported majority claim.
- Stable `leute` integration identifiers that preserve current `personen` spelling. Existing entities receive archive links; future related-post integration remains separate.
- Feature, layout, frontmatter, and design documentation updated. Work tracked in [the implementation issue](https://github.com/davidsneighbour/samui-samui.de/issues/1937).

## Research corrections and evidence limits

The pinned Wikipedia list revision is 1386761184. Its chronology is the baseline, not an independently reconstructed legal history. The government's directory corroborates the current official numbering and shows that cabinet periods can differ from individual PM chronology. Historical term dates have not all been verified from original royal instruments; the public source notes state this limitation.

The PRD notice confirms Paetongtarn's command was dated 16 August 2024 and received on 18 August. The initial suspicion that the table's 16 August start was wrong was rejected after reading the notice. Anutin's first appointment is dated 7 September 2025; his second appointment was effective 19 March 2026, received on 20 March. The March 2026 reappointment remains a sourced note within one continuous range from September 2025. Sangad's biography gives a full birth date in 1916, unlike the summary table's 1915; the biography is used. Banharn's full birth date was read from the biography's human-readable infobox rather than inferred from its missing machine-readable birthday field.

Open-ended service ends visually at the explicit snapshot date, 30 November 2026. This is not a live political feed. Party changes that are only dated to a year remain textual year-level annotations. The relationship layer is a documented set of family ties, not a complete family tree or political-alliance network. Commons attribution is verified against the file's own licensing metadata, not an independent legal investigation into the original historic copyright.

## Verification results

- `npm run check`: passed, including formatting, lint, content/types, taxonomy and related-post validation, worker contracts, and all 596 unit tests across 62 files.
- Focused timeline tests: 11 tests cover real calendar dates, numbering, returns and acting periods, local portrait files and attribution, canonical integration IDs, relationship references, accurate range widths, collision-free bounds at all four zoom levels, leap days, and the wide-layout opt-in.
- Chromium browser suite: all five tests passed, covering a 1440px wide desktop shell, normal-width Infothek index, zoom, numbered and decade navigation, dialog focus restoration, family/party layers, search, 390px mobile bottom-sheet bounds and page overflow, no JavaScript, and Astro client navigation in both directions. Screenshots inspected at desktop and mobile widths.
- Static build: final `npm run build` passed after the editorial correction, width changes, and reusable-component cleanup; content/type contracts, static routes, image optimisation, Pagefind, and the audit URL sample completed.
- `design.md lint`: zero errors; four pre-existing orphan-token warnings already accepted in DESIGN.md.
- No push or deployment performed. Finish with a local Conventional Commit referencing the implementation issue, including this plan despite the normal scratch ignore rule.

## Requested refinement on 30 November 2026

- Added verified Thai Wikipedia names and source links for all 43 people. Checked 41 linked German biographies through MediaWiki language links and confirmed that all linked pages exist; no German biography was found for Niwatthamrong or Suriya.
- Combined first/current shortcuts and numbered PM pagination, with a moving five-number window, first/last numbers, ellipses, and the selected number marked accessibly.
- Added modal previous/next controls through all 59 chronological service ranges, including acting and military entries, with announced period context, disabled boundaries, and focus restoration to the last card viewed.
- Moved search above the timeline. Desktop results use a panel capped at half the viewport height; mobile results open on demand without a height cap. All full biographies remain available without JavaScript and in print.
- Grouped Anutin's continuous service into one range. PRD's re-election report states that he had been PM since September 2025; the 19 March 2026 reappointment remains documented in notes and sources.
- Verified desktop/mobile screenshots and 320px, 390px, 768px, and 1440px layouts. All cards fit, and no page overflow was observed. The five browser tests include complete range traversal, search, keyboard/modal focus, print, no JavaScript, and Astro navigation.
- Final checks: `npm run check` passed (596 tests), `npm run build` passed, focused browser suite passed, Impeccable detector returned no findings, and design lint returned zero errors with the four existing documented orphan-token warnings.
