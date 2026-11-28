# Homepage reading and discovery

The homepage is a reading surface for Samui? Samui!, rather than a travel landing page. It keeps the latest eligible article in full, followed by ten recent-post previews and a mixed editorial discovery section. This direction was confirmed in [#1900](https://github.com/davidsneighbour/samui-samui.de/issues/1900).

## Post selection and pagination

`orderPostsForHomepage` preserves the existing featured-post eligibility and digital-relic rules. `paginateHomepagePosts` in `src/utils/homepage-posts.ts` then divides that ordered list once: the first page has the full lead plus `homepagePreviewCount` previews, and later pages use `postsPerPage`. Both settings live in `src/data/setup.json`; the agreed values are 10 previews and 20 posts on later pages.

Both `src/pages/index.astro` and `src/pages/seite/[seite].astro` use the same partition. With enough posts, the homepage contains entries 1–11, page two entries 12–31, and page three entries 32–51. Empty input still produces a homepage and no continuation routes. Reducing the homepage count must never skip the posts between its last preview and page two. Existing pagination URLs remain `/seite/2/`, `/seite/3/`, and so on, while their contents shift to keep the sequence continuous.

The full lead article and its comments remain together. Its content-rendering contract is documented in [Blog list previews](../components/blog-list-previews.md).

## Reading hierarchy and navigation

The homepage has a small, labelled navigation row with ordinary fragment links to `#weitere-beitraege` and `#und-sonst`. The recent-post link is omitted when there are no previews. Both destinations are focusable headings, so keyboard activation can move into the destination rather than leaving focus at the original link. The shared sticky navigation already measures its height and sets root scroll padding; fragment destinations use that clearance. The jumps glide instead of snapping, so the visitor sees that both targets are on the same page; see [In-page scrolling](in-page-scrolling.md). From the "Weitere aktuelle Beiträge" section downwards, the floating [back-to-top button](../components/back-to-top.md) always shows. The links themselves need no client-side script, including after Astro view transitions.

The full lead omits its article breadcrumb and repeated header separator. Title, publication metadata, topics, place links, full rendered body, and comments remain. Individual article pages retain their breadcrumbs. `BlogList.astro` renders the lead and the previews as separate groups, with the heading `Weitere aktuelle Beiträge` before the preview list. Original post indices remain attached to the records so alternating media alignment is preserved.

## Mixed discovery

`HomepageDiscovery.astro` renders `Und sonst?` after post pagination and before the shared weather widget and utility footer. Its six destinations are deliberately selected in `src/data/homepage-discovery.ts`, grouped as `Samui und Thailand`, `Aus dem Archiv`, and `Patrick und dieses Blog`. Each has a descriptive link label and a short explanation. The initial selection links to weather and travel topic archives, the January 2005 departure story, the advertising series, the author page, and IUMAS.

These are internal reading suggestions, not live travel guidance. Introductory copy explicitly states that older information may be outdated, and the historical departure story is labelled January 2005. Keep future selections factual, check their routes, and avoid promoting an old service, price, or calendar as current. The experimental timeline and the 2019 holiday calendar are not included.

The discovery area uses unboxed text groups with the existing page foreground, Panton typography, spacing, and focus treatment. Groups stack on narrow screens and sit in three columns from `md` upward. There are no added images, external requests, scripts, or animation dependencies. Both themes and reduced-motion behaviour inherit the existing system.
