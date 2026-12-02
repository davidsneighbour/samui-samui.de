# Site architecture overview

Orientation for routes, content collections, integrations, and path aliases. Behavioural rules for these areas are in `.agents/instructions/`.

## Astro foundation

Static output (`output: 'static'`) through `astro.config.ts`. Integrations: `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss`, a hand-rolled `pagefind` build integration (`src/scripts/integrations/pagefind.ts`), and `@tailwindcss/vite` for styling. Path aliases (`@assets`, `@components`, `@config`, `@content`, `@data`, `@layouts`, `@packages`, `@pages`, `@scripts`, `@styles`, `@test`, `@utils`, `@/*`) are defined in `tsconfig.json`.

## Content collections

Defined in `src/content.config.ts`:

* `posts`: `src/content/posts/**/index.md`, about 2,000 posts, the oldest from 2005.
* `personen` (people): `src/content/personen/**/_index.md`.
* `orte` (places): `src/content/orte/**/_index.md`.
* `ereignisse` (events): `src/content/ereignisse/**/_index.md`.
* `themen` (topics): `src/content/themen/**/_index.md`.

`src/content/` also holds non-collection content such as `feiertage/` and `sitewide/` (data only, for example the author-bio footer wired into every post).

## Pages

`src/pages/` has a route for every content type, including `index.astro` (paginated home and blog list), `[...slug].astro` (individual posts), `archiv/` (archive index, years, and the four taxonomy pages), `seite/` (pagination), `feiertage.astro`, `timeline.astro`, `kontakt.mdx`, `suche.mdx`, `ueber-mich.mdx`, legal pages below `kleingedrucktes/` (including `datenschutzerklaerung.mdx`), `404.astro`, `rss.xml.js`, `robots.txt.js`, and `opensearch.xml.ts`. List `src/pages/` for the current set.
