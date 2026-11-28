# Homepage reading and discovery

The homepage is a reading surface for Samui? Samui!, rather than a travel landing page. It keeps the latest eligible article in full, followed by ten recent-post previews and a mixed editorial discovery section. This direction was confirmed in [#1900](https://github.com/davidsneighbour/samui-samui.de/issues/1900).

## Post selection and pagination

`orderPostsForHomepage` preserves the existing featured-post eligibility and digital-relic rules. `paginateHomepagePosts` in `src/utils/homepage-posts.ts` then divides that ordered list once: the first page has the full lead plus `homepagePreviewCount` previews, and later pages use `postsPerPage`. Both settings live in `src/data/setup.json`; the agreed values are 10 previews and 20 posts on later pages.

Both `src/pages/index.astro` and `src/pages/seite/[seite].astro` use the same partition. With enough posts, the homepage contains entries 1–11, page two entries 12–31, and page three entries 32–51. Empty input still produces a homepage and no continuation routes. Reducing the homepage count must never skip the posts between its last preview and page two. Existing pagination URLs remain `/seite/2/`, `/seite/3/`, and so on, while their contents shift to keep the sequence continuous.

The full lead article and its comments remain together. Its content-rendering contract is documented in [Blog list previews](../components/blog-list-previews.md).
