# IUMAS

`IUMAS` is `SAMUI` backwards. It is the site's own history of how the weblog presented itself over time — a read-only archive, not a data source the live site depends on.

Canonical route: [`/iumas/`](../../src/pages/iumas/index.astro). Legacy route `/taglines/` permanently redirects to it (see `public/.htaccess`, next to the existing `/tags/` → `/archiv/themen/` rule).

## Source of truth

`src/data/setup.json` is the source of truth for what the live site currently shows (`title`, `siteDescription` — the latter doubles as the masthead tagline and the meta/OG/Twitter description). `src/components/layout/header/Header.astro` reads `setup.json` directly and never depends on `iumas.json`.

`src/data/iumas.json` is a historical log, not a live data source. **Whenever `setup.json`'s `title` or `siteDescription` changes, append a matching dated entry to `iumas.json` in the same change** (`type: "title"` or `type: "subtitle"`, `from` set to that day). Add the history entry by hand in the same commit; the sync test in `src/test/iumas.test.ts` checks that the newest subtitle matches `setup.siteDescription`. The subtitle recorded for 10 October 2026 is "Mehr über Samui, als vernünftigerweise nötig wäre.", and the subtitle recorded for 27 November 2026 is "Mehr über mein Leben auf Koh Samui, als vernünftigerweise nötig wäre.".

## Four tracked dimensions

Historical recovery is documented in [IUMAS header and domain research](iumas-history-research.md), with recovered Git assets and a machine-readable evidence manifest. Its findings are included in the public timeline as observations, with domain context, screenshot previews, contemporary post links, and unresolved leads below the graph.

The retained history starts in January 2005. Earlier findings have been removed from the timeline, page narrative, research report, manifest, and CDX extracts at the owner's request. Undated header records remain where their use is confirmed, without inventing dates.

IUMAS tracks four independent dimensions, each with its own history:

* `title` — site/domain identity, e.g. `schreibbloga.de` and later `samui-samui.de`
* `subtitle` — historical taglines (the text shown under the masthead title)
* `image` — masthead/header artwork and its variants
* `logo` — masthead/wordmark/logo treatments

These can change independently, and more than one can change on the same date. Each timeline event represents one change in exactly one dimension — IUMAS does not model complete masthead "versions".

## Data model

`src/data/iumas.ts` loads and validates `src/data/iumas.json` (a flat array, one object per event):

```ts
type IumasDatePrecision = 'day' | 'month' | 'year' | 'unknown';
type IumasEntryType = 'title' | 'subtitle' | 'image' | 'logo';

interface IumasSource {
  type: 'git' | 'wayback' | 'screenshot' | 'backup' | 'memory' | 'other';
  reference?: string; // e.g. a Git commit hash
  url?: string;
  note?: string;
}

interface IumasEntry {
  type: IumasEntryType;
  from: string | null; // ISO date, or null when precision is "unknown"
  precision: IumasDatePrecision;
  dateKind?: 'change' | 'observation'; // Defaults to change; observations do not start periods.
  value: string;
  source?: IumasSource;
  note?: string;
  alt?: string; // "image" entries only
}
```

`getIumasValidationErrors()` runs at build/import time (`parseIumasEntries()` throws on the first invalid dataset) and checks entry shape, event type, date precision, real ISO dates, source shape, plain-text markup/HTML-entity issues in `value`/`note`/`source.note`/`alt`, and duplicate rejection (below).

### Same-date events

Several events may share one date — e.g. a redesign that changes the title, logo, subtitle, and image all on the same day. This is valid. Only true duplicates are rejected, using the deterministic identity `type + from + value`.

### Adding a future record

Append an object to `src/data/iumas.json` with the appropriate `type`. Leave `from: null` and `precision: "unknown"` for anything without a confirmed date; prefer a `source` (a Git commit reference is strongest) whenever one exists.

Use `dateKind: "observation"` when the date belongs to a screenshot, archive capture, or surviving configuration snapshot rather than a known change. `from` then records the evidence date, displayed as `Belegt am …`. Such entries sort normally, but never set period boundaries or receive an `aktuell` badge. An undated observation displays `Einsatz nicht belegt`. Do not convert a capture into a fictitious start date. A confirmed historical use with unknown dates remains an undated change entry: the ripple header is confirmed by Patrick's first-hand memory and uses `source.type: "memory"`, while its original file is independently preserved in Git.

### Git source provenance

Sources link directly to checked screenshots, Wayback captures, or Git commits, with German explanatory notes. References identify the commit introducing wording into the website configuration where verified; otherwise, the record is an observation of a surviving configuration snapshot. The Thai subtitle now links to its October 2006 screenshot; its translations were added later. The initially imported subtitle is an observation dated 19 March 2018, not an invented start date. The current elephant header links to its introducing Git commit rather than relying on EXIF metadata alone; repository introduction does not prove the exact deployment time.

### Adding an image entry

Set `value` to the asset path (as referenced elsewhere in the site, e.g. `/assets/header/...`) and always include a meaningful `alt`. Missing image files don't break the build or the page — the timeline renders a plain `<img>`, not an `astro:assets`-processed image, since header photos currently live in `public/` rather than under `src/`.

## Current value per dimension

"Current" is derived independently per type from change entries only — there can be a current title, logo, subtitle, and image all at once. Observations never replace current values:

```ts
getCurrentIumasValue('subtitle'); // -> IumasEntry | undefined
```

Returns `undefined` for a dimension with no change entries (e.g. `logo`, until historical logo data is added). An undated current change displays `Beginn unbekannt`. This is used only to mark entries as current (`isCurrent`) on the `/iumas/` archive timeline itself — it does not feed the masthead. The masthead (`src/components/layout/header/Header.astro`) reads `title`/`siteDescription` straight from `setup.json`; its tagline info link merely points at `/iumas/` for history.

## Period calculations

Periods (`"seit ..."`, `"X – Y"`) are calculated per type, independently. An `image` event never shortens or extends a `subtitle` period, and vice versa — see `buildIumasTimeline()`'s per-type pass in `src/data/iumas.ts`.

Only change entries participate in that pass. A later observation of another wording does not truncate a known period, imply uninterrupted use, or make an unverified image current.

## Global ordering

The rendered timeline is newest first across all four types combined. Ties on equal (or both-unknown) dates break deterministically by type order — `title`, `logo`, `subtitle`, `image` — rather than relying on array/sort stability.

## The four-lane graph

`src/pages/iumas/index.astro` renders the timeline as a small Git-branch-inspired graph: four persistent vertical rails (one per type, in a stable colour defined once in `src/styles/theme.css` as `--iumas-title`/`--iumas-logo`/`--iumas-subtitle`/`--iumas-image`; the same values serve both themes because the graph sits on the `card` surface, which stays light in dark mode), with one node per event on its own rail and a short connector to that event's content row.

This is **not** a real Git graph: no merges, no branches, no parent relationships — just fixed lane positions. It's implemented with plain CSS (a single absolutely positioned background layer draws the continuous rails behind the list) and no runtime JS or graph library. Each event's type is always shown as explicit German text (`Titel`/`Logo`/`Untertitel`/`Kopfbild`) in addition to the lane colour and node icon, so the graph never relies on colour alone.

## Migrating from the old tagline data

The previous `/taglines/` implementation (`Tagline*` types, `src/data/taglines.json`) tracked only the subtitle dimension. Its entries were migrated into `iumas.json` as `type: "subtitle"` with `text` renamed to `value`; all dates, precision, notes, and sources were preserved as-is.
