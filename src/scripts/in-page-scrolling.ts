/**
 * Smooth scrolling for jumps within the current page only.
 *
 * `theme.css` sets `scroll-behavior: smooth` on `<html>` unless it carries
 * `data-instant-scroll`, so same-page fragment links (homepage jump links,
 * footnotes, skip link) visibly glide to their target. That motion tells the
 * visitor they stayed on the same page.
 *
 * Arriving on a page must not glide, or a link to an anchor on another page
 * would look like an in-page jump:
 *
 * - On the first load, an inline script in `BaseHead.astro` sets
 *   `data-instant-scroll` before the browser scrolls to the URL fragment.
 * - On a view-transition navigation, `astro:before-swap` sets it on the
 *   incoming document; Astro copies `<html>` attributes during the swap and
 *   then scrolls to the fragment.
 *
 * The window `load` event (first load) and `astro:page-load` (after a swap)
 * remove the attribute again. Both are needed: pages without
 * `<ClientRouter />`, such as the homepage, never fire Astro events.
 * Reduced motion keeps instant jumps through the global rule in `theme.css`.
 */

const INSTANT_ATTRIBUTE = 'data-instant-scroll';

declare global {
  interface Window {
    SamuiInPageScrollingBound?: boolean;
  }
}

export function installInPageScrolling(): void {
  if (window.SamuiInPageScrollingBound) return;
  window.SamuiInPageScrollingBound = true;

  document.addEventListener('astro:before-swap', (event) => {
    event.newDocument.documentElement.setAttribute(INSTANT_ATTRIBUTE, '');
  });

  // Wait one frame so the arrival scroll has been applied first.
  const enableSmoothScrolling = () => {
    requestAnimationFrame(() => {
      document.documentElement.removeAttribute(INSTANT_ATTRIBUTE);
    });
  };

  if (document.readyState === 'complete') {
    enableSmoothScrolling();
  } else {
    window.addEventListener('load', enableSmoothScrolling, { once: true });
  }
  document.addEventListener('astro:page-load', enableSmoothScrolling);
}
