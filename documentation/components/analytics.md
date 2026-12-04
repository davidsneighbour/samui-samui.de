# Analytics

`Analytics.astro` renders the Matomo tracking snippet, reading `matomoHost` and `matomoSiteId` from `src/data/setup.json`. It is included from `Footer.astro`, intentionally last in the page, and only in production builds (`import.meta.env.PROD`) — see AGENTS.md § Analytics for why the include position must not move.

`MatomoOptOut.astro`, rendered on the Datenschutz page (`src/pages/kleingedrucktes/datenschutzerklaerung.mdx`), lets a visitor opt out of tracking via Matomo's own `optUserOut`/`forgetUserOptOut`/`isUserOptedOut` JS API, pushed onto the same `_paq` queue `Analytics.astro` uses. Matomo persists the choice itself (a `mtm_consent_removed` cookie set outside the `disableCookies` tracking-cookie restriction) so it survives future visits; the component does not implement its own storage. Because `Analytics.astro` only runs in production, the opt-out control only reaches a working Matomo tracker in production/preview builds, not `astro dev`.

## What is tracked

Every call goes through Matomo's `_paq` queue. Outside production builds `_paq` does not exist, so the calls do nothing in `astro dev`. Event names never contain form contents or other personal data.

| What | Matomo call | Where |
| --- | --- | --- |
| First page of a visit | `trackPageView`, `enableLinkTracking` | `Analytics.astro` |
| Every later page (client-router navigation, back and forward) | `setReferrerUrl`, `setCustomUrl`, `setDocumentTitle`, `trackPageView`, `enableLinkTracking` on `astro:page-load`, in the order of Matomo's [single-page-app guide](https://developer.matomo.org/guides/spa-tracking) | `Analytics.astro` |
| Outlinks and downloads | `enableLinkTracking` | `Analytics.astro` |
| Internal search (header box, archive box, `/suche/`) | `trackSiteSearch(term, false, resultCount)` | `src/scripts/analytics/track-pagefind-search.ts` |
| Theme switch | `trackEvent('Theme', 'Switch', 'dark' or 'light')` | `ThemeToggle.astro` |
| Contact form | `trackEvent('Contact form', action[, name])`: `Start` (first input), `Invalid` (submit with invalid fields, once per attempt), `Submit`, `Sent` (with HTTP status), `Error` (HTTP status or `exception`) | `ContactForm.astro` |

Why the page-view listener exists: the client router does not run an inline script again when a script with the same text already ran ([Astro runtime rules](../../.agents/instructions/astro-runtime.instructions.md)). Without the listener, Matomo saw only the first page of each visit. The script must not get `data-astro-rerun`, because that would load `matomo.js` again on every page. The listener compares path and query, so the first page and in-page hash links do not count twice.

Why search waits: Pagefind searches while the visitor types (150 to 300 ms after a key), so one search gives results for "Lam", "Lamai", "Lamai B", and so on. Only a term whose results stay unchanged for 1.5 seconds is tracked, and the same term only once in a row. A pending term is sent at once when the visitor follows a result or leaves the page (`astro:before-preparation`, `pagehide`). Unit tests: `src/test/track-pagefind-search.test.ts`.

TypeScript modules use the helpers in `src/scripts/analytics/matomo.ts` (`trackEvent`, `trackSiteSearch`). Inline scripts such as the contact form push to `window._paq` directly.

When you add a tracked action, add it to this table and to the Matomo section of the privacy policy (`src/pages/kleingedrucktes/datenschutzerklaerung.mdx`).

## Matomo tracking references

* [JavaScript tracking guide](https://developer.matomo.org/guides/tracking-javascript-guide) — conceptual overview of how the `_paq` push-queue works and common tracking patterns.
* [JavaScript tracking API reference](https://developer.matomo.org/api-reference/tracking-javascript) — the full list of `_paq.push([...])` methods (`trackPageView`, `trackSiteSearch`, `setCustomDimension`, etc.) available in the client-side snippet used here.
* [HTTP Tracking API reference](https://developer.matomo.org/api-reference/tracking-api) — the server-side tracking endpoint (`matomo.php`), used by the `<noscript>` pixel fallback in `Analytics.astro`.

Consult the JS API reference before adding new `_paq.push([...])` calls anywhere in the site (for example, `trackSiteSearch` on `/suche/`); consult the HTTP Tracking API reference only when touching the `<noscript>` fallback or any other direct `matomo.php` request.

## Server-side settings

The Matomo instance anonymises IP addresses by two bytes (for example `192.168.xxx.xxx`) immediately when a request arrives, so full IP addresses are never stored. Collected data is kept for one year. The privacy policy states both values; update it when either setting changes.
