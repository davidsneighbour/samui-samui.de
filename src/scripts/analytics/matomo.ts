// Small wrappers around Matomo's `_paq` queue, defined by Analytics.astro in
// production builds only. Without it (astro dev, opted-out tracker not yet
// loaded) every call is a no-op. API reference:
// https://developer.matomo.org/api-reference/tracking-javascript
//
// Never pass form contents or other personal data as event names: the
// privacy policy (Einsatz von Matomo) promises that only the action is
// recorded.

/** trackEvent(category, action, [name]) */
export function trackEvent(
  category: string,
  action: string,
  name?: string,
): void {
  window._paq?.push(
    name === undefined
      ? ['trackEvent', category, action]
      : ['trackEvent', category, action, name],
  );
}

/** trackSiteSearch(keyword, [category], [resultsCount]) */
export function trackSiteSearch(keyword: string, resultsCount: number): void {
  window._paq?.push(['trackSiteSearch', keyword, false, resultsCount]);
}
