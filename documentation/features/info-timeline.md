# Information timelines

The provisional section label is **Infothek**, at `/info/`. The first page is `/info/premierminister-thailands/`. It is an information page, not a dated blog post. Per the owner’s instruction, Infothek is deliberately absent from the main navigation during implementation; its pages remain reachable by URL. Public copy is German. No deployment is part of this implementation.

## Architecture

`src/components/features/info-timeline/Timeline.astro` renders a generic range timeline, with progressive enhancement in `timeline-client.ts`. It accepts an instance ID, ordered items, and an explicit snapshot end date. Items provide a stable range ID, person/group ID, title, number, caption, image, status, and optional party/family annotations. Page-specific biographies are supplied through its slot. A slot article with `data-detail` matching a group ID supplies dialog content and the permanent list entry. IDs are instance-prefixed. The custom element attaches listeners per instance and aborts them on disconnect, including Astro client-router swaps.

`src/utils/info-timeline/layout.ts` owns the independent UTC day scale and packing. Every day has equal width, including leap days. Short ranges retain their true subpixel widths: no minimum duration is invented. Cards alternate sides in chronological order. A greedy allocator shifts overlapping cards to the right in their row. The two fixed rows keep the axis close to the cards on mobile; dense periods can have long connectors, especially at the lowest zoom. Card bounds do not overlap. Orthogonal SVG connectors lead from the midpoint of each true range to its card. Ranges have separate regular, acting, and military tracks so overlapping acting service remains visible. This is an interval chronology, not a continuous model of constitutional authority.

Zoom ranges from 48 to 384 pixels per mean Gregorian year and preserves the date at the viewport centre. Number links focus and reveal a person's first regular term; all their terms highlight together. The first/latest shortcuts, decade selector, native horizontal scrolling, and keyboard-focusable scroll region provide other routes through the axis. Hover never changes geometry. A card click opens a native modal dialog; Escape closes it and focus returns to its opener. Mobile uses the same horizontal axis and a bottom sheet. Reduced motion disables smooth scrolling. The list is searchable, printable, and available without JavaScript. No image or historical data request is made to a third party at runtime.

## Editorial data and validation

`src/data/thailand/prime-ministers.yaml` holds one record per person, with official person numbering and multiple ranges. Returning premiers keep their original numbers. Adjacent cabinets are normally grouped into continuous terms. Anutin's independently verified second appointment in March 2026 is explicitly split. Military leaders and acting-only people have null numbers; numbered people can also have earlier military or acting ranges. An acting period is not a new numbered premiership. Surayud's interim government is an officially numbered PM appointment, unlike a junta leadership period.

`leute` preserves the agreed integration field name but targets the site's current `personen` IDs. In particular, `prayut-chan-o-cha` maps to `prayuth-chan-ocha`, and `prawit-wongsuwon` maps to `prawit-wongsuwan`. No person collection entries are fabricated. Existing people get archive links; creating the remaining entries and embedding related posts is future work. Existing `personen` schema fields are `born`, `died`, `image`, `subtitle`, and the common entity fields.

The Zod schema in `schema.ts` rejects impossible dates, unknown fields, reversed or overlapping per-person ranges, duplicate IDs/integration keys/numbers, incomplete official numbering, missing portrait credits, and ranges beyond the snapshot. Relationships are separately validated and must reference distinct existing people. Birth/death dates permit year precision where the checked biography does not provide an unambiguous full date. Do not convert an unknown day to 1 January. The explicit `checkedThrough` date makes open-ended range rendering deterministic and prevents a later build from silently claiming new research.

## Sources and conventions

The base chronology is the English Wikipedia list, revision **1386761184**, checked on **30 November 2026**. Biography pages supply life dates. Sangad's biography gives 4 March 1916, whereas the summary table gives 1915: the biography date is retained. Source URLs travel with each person. The public page links the revision, the government archive, the government's current PM biography, and appointment notices.

The Royal Thai Government directory corroborates official person numbering. Its dates sometimes describe cabinets rather than the list's political succession boundaries (for example, Prayut's second cabinet ends in September 2023, while the list ends his PM range in August). Historical term dates are based on the list; they have not all been independently established from original appointment instruments. This limitation is stated on the page. The source list also leaves small one-day transition gaps; these are preserved rather than filled by inference.

The PRD notice for Paetongtarn says the royal command was dated **16 August 2024** and received on **18 August**. Keep 16 August as the range start; do not confuse the ceremony with the command. PRD confirms Anutin's first appointment on **7 September 2025** and second effective appointment on **19 March 2026**, received on 20 March. A cabinet dissolution and caretaker phase do not on their own terminate an individual's PM range.

Thaksin's leave in 2006, Prayut's suspension in 2022, and Paetongtarn's suspension in 2025 explain overlapping acting ranges. The family layer documents only Thaksin's sister Yingluck, daughter Paetongtarn, and brother-in-law Somchai (married to Yaowapha). It does not infer kinship from party affiliation. Party strings distinguish military/independent categories from parties and retain year-level changes without inventing exact change dates. The layer gives card annotations and sourced family explanations, not an exhaustive genealogical graph or party-successor map.

## Portrait provenance

All 43 portraits are local WebP files under `public/assets/info/prime-ministers/`. They were resized from Commons thumbnails, with author, licence, licence URL, Commons file URL, modification notice, credit, and verification date stored in YAML and displayed in the list and dialog. Commons `imageinfo` extended metadata was checked for every selected file, including the separate `Attribution` field. Anand's cropped image lacks a machine-readable Artist, but its licence attribution explicitly identifies Universitätsarchiv St.Gallen, Regina Kühne, and HSGN 028/01026. Meechai's image uses the European Parliament reuse terms and requires © European Union credit. Public-domain works retain their named or explicitly unknown author. These are file-page licensing claims, not an independent legal audit of historical authorship.

To replace a portrait, inspect its Commons file page and licence, download and resize it locally, update all credit fields, and check the rendered attribution. Do not choose an arbitrary search thumbnail or hotlink. Preserve the original file-page link, and include any required specific attribution in addition to the Artist field. Do not automatically overwrite editorial YAML from Wikipedia.

## Verification

Focused tests cover calendar validity, official numbering, chronology, integration IDs, portrait files/metadata, relationships, day proportionality, packed card bounds, and connectors at each zoom level. Browser checks cover the controls, dialog focus, mobile sizing, optional layers, list search, no-JavaScript access, and Astro navigation. See `scratch/plan.info-timeline.md` for this task's recorded results and limitations.

## Page width

The timeline page sets `wide-layout: true` in its frontmatter configuration, using the shared [wide page layout](../components/page-layout.md). At large desktop widths the shell uses 90% of the screen, while explanations and person entries retain the usual reading measure. Future horizontal timelines can opt in with the same field rather than adding route-specific layout rules.
