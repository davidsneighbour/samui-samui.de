# Life timeline editor

A form-based editor for the [`/timeline/`](life-timeline.md) data. It runs only on the dev server: it reads and writes `src/data/life-timeline.json` and `src/data/map-points.json` directly, so you commit the result like any other data change. It is never built, deployed, or reachable on the live site.

## Open the editor

1. Start the dev server: `npm run dev`.
2. Open `/timeline/editor/` on the dev server, for example `https://localhost:4321/timeline/editor/`.
3. Edit, then select **Save**. Open `/timeline/` in a second tab to see the result; it updates when the files change.
4. Commit the two JSON files.

A dev server that was already running when the editor was added must be restarted once, because Astro loads integrations together with `astro.config.ts`.

## What you can do

* **Entries.** The left column lists the years. Each year can hold several entries. Add an entry for any year with **New entry in year**, or add another entry to an existing year with the **+** next to it. Entries in the same year are "moments" that play in list order; use the up and down arrows to change that order. **Duplicate** copies an entry into the same year as a moment (it drops `endYear` and `currentLocation`, because two periods must not overlap).
* **Map points per entry.** Each entry can list several map points. Add them from the existing points, set an optional label, role, and [marker style](life-timeline.md#marker-styles), reorder them, or remove them. The order is the order on `/timeline/`. The marker style select lists the styles registered in code and shows a live preview; new styles are added in code, not in the editor.
* **Map points.** Click the map to pick a coordinate. Then create a new point there (the slug is suggested from the title, with German umlauts transliterated, for example `muenchen`), optionally adding it to the selected entry. You can also move the selected point to the picked coordinate, or edit its title, description, tags, coordinates, and zoom. Renaming a slug updates every entry that uses it. A point that is still used cannot be deleted.
* **Camera, transition, timing, and image.** The form covers every field of the [data schema](life-timeline.md#data-schema). **Use the editor map's zoom, pitch, and bearing** copies the current view of the editor map into the entry's camera. For a **Journey**, the entry's map points are the arrival place, while **From** and **To** describe the flight; when **To** is not one of the entry's map points, the journey fields warn that the flight would not play and offer a button that makes **To** the entry's map point. The transition type **Zoom out, move, zoom in** shows an **Overview zoom** field; see [Zoom-out-in transitions](life-timeline.md#zoom-out-in-transitions). Empty fields mean "not set" (inherit or use the default), and are not written to the file.

## Validation and saving

The editor checks the draft on every change and lists the problems at the top. **Save** is available only when there are no problems. The dev server then checks the draft again before it writes anything, so an invalid draft can never break `/timeline/`. Both sides use the same rules (`src/utils/life-timeline-editor.ts`):

* the JSON shape guards and `getLifeTimelineValidationErrors()` from `src/utils/life-timeline-validation.ts`, which `src/data/life-timeline.ts` also runs when `/timeline/` loads;
* map-point rules: unique slugs in lowercase letters, digits, and hyphens, a non-empty title, and valid latitude, longitude, and zoom;
* editor-only rules: the same map point only once per entry, and a route for every `journey` transition.

On save, the editor removes values that only mean "not set" (empty strings, `false`, empty objects), sorts the entries by year (entries in the same year keep their order), writes both files, and formats them with `biome check --write` so they match the pre-commit hook. Saving unchanged data gives byte-identical files.

The dev server reloads open pages when the data files change, including the editor itself. The editor expects this: it does not ask "leave page?" during a save, and after the reload it selects the same entry and point again and shows "Saved".

## How it stays out of the deployment

* `src/scripts/integrations/timeline-editor.ts` is an Astro integration. It injects the route and adds the endpoint only when Astro runs with `command === 'dev'`. For `astro build` it does nothing.
* The page entry point is `src/dev/timeline-editor.astro`, outside `src/pages/`, so file-based routing never builds it. It also returns 404 if it is ever rendered outside dev mode.
* The endpoint `/__dev/timeline-editor` is a Vite dev-server middleware (GET reads both files, PUT writes them). It exists only in the dev server process.
* The editor components live in `src/components/features/life-timeline/editor/` and no built page imports them.

## Security notes

The dev server listens on the LAN (`server.host` in `astro.config.ts`), so the endpoint accepts writes only from a page on the same dev server: the request must send an `Origin` that matches the host (HTTP/2 `:authority` included) and a JSON content type, which a plain HTML form on another site cannot send. The endpoint writes only the two fixed data files, and only after validation. Request bodies are limited to 2 MiB.

## Files

| File | Purpose |
| --- | --- |
| `src/scripts/integrations/timeline-editor.ts` | Dev-only integration: route injection and the read/write endpoint. |
| `src/config/life-timeline-editor.ts` | Route and endpoint paths, shared by the integration and the page. |
| `src/dev/timeline-editor.astro` | Page entry point. |
| `src/components/features/life-timeline/editor/` | React editor: `TimelineEditor.tsx` (state, save), `EntryList.tsx`, `EntryForm.tsx`, `PointsPanel.tsx`, `EditorMap.tsx`, form primitives in `fields.tsx`, pure state helpers in `editor-state.ts`. |
| `src/utils/life-timeline-editor.ts` | Validation and normalisation rules shared by the browser and the endpoint. |
| `src/test/life-timeline-editor.test.ts` | Tests for the rules and the state helpers. |

The form primitives in `fields.tsx` reuse the token classes of `src/components/ui/input.astro`, `label.astro`, and `button.astro`, because Astro components cannot render inside a React island. Keep them in step when those primitives change.
