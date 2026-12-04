import type { Instance, PagefindSearchResult } from '@pagefind/component-ui';
import { trackSiteSearch } from './matomo.ts';

// Matomo internal search tracking (see AGENTS.md § Analytics for the
// "loaded from the footer, tracks may be lost" tradeoff this relies on).
// Shared across every Pagefind instance on the site (the sitewide header
// searchbox, the archive page searchbox, and the dedicated /suche/ page) so
// a search fires the same trackSiteSearch call regardless of which UI the
// visitor used, including the typeahead dropdowns where the term never
// appears in the URL.
//
// Pagefind searches while the visitor types (150–300 ms debounce), so one
// search produces results for "Lam", "Lamai", "Lamai B", … Only the term
// whose results stayed unchanged for SETTLE_MS is tracked, once. A pending
// term is sent at once when the visitor leaves the page or follows a result.

export const SETTLE_MS = 1500;

/** The part of a Pagefind instance this module uses. */
export type SearchSource = Pick<Instance, 'on' | 'searchTerm'>;

export function trackPagefindSearch(instance: SearchSource): void {
  let pending: { term: string; count: number } | undefined;
  let lastTracked = '';
  let timer: ReturnType<typeof setTimeout> | undefined;

  const flush = () => {
    clearTimeout(timer);
    timer = undefined;
    if (!pending) return;
    const { count, term } = pending;
    pending = undefined;
    if (term === lastTracked) return;
    lastTracked = term;
    trackSiteSearch(term, count);
  };

  instance.on('results', (...args) => {
    const results = args[0] as PagefindSearchResult;
    const term = instance.searchTerm.trim();
    clearTimeout(timer);
    if (!term) {
      // A cleared box ends the search; the same term may count again later.
      pending = undefined;
      lastTracked = '';
      return;
    }
    pending = { count: results.results.length, term };
    timer = setTimeout(flush, SETTLE_MS);
  });

  document.addEventListener('astro:before-preparation', flush);
  window.addEventListener('pagehide', flush);
}
