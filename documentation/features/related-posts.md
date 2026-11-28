<!-- markdownlint-disable MD013 -->
# Related posts

Individual blog posts show up to four links under "Verwandte Beiträge", between the article body and chronological navigation. Hand-picked posts from the `related` frontmatter come first; posts that share a taxonomy value fill the remaining places. The section is omitted when a post has neither. It uses existing card, link, heading, spacing, radius, and focus tokens, stacks on small screens, and uses two columns from the `sm` breakpoint. Each link includes its publication date, formatted in German using Thailand time, and the existing plain-text `description` when present. Descriptions use the existing small body text and muted text tokens and are visually clamped to two lines; the full text remains available to assistive technology. Missing or blank descriptions produce no excerpt. It requires no browser JavaScript and is excluded from Pagefind text indexing.

`src/utils/related-posts.ts` builds an inverted taxonomy index once during route generation. Each distinct shared canonical value contributes four points for `ereignisse`, three for `personen`, two for `orte`, or one for `themen`. Scores add across values and taxonomies. This favours specific event connections over a single broad topic match. References may be strings or Astro reference objects; identical IDs in different taxonomies remain distinct. Holidays are outside this discovery model.

The current post is excluded, duplicate values count once, and each candidate appears once. Results sort by score descending, publication instant descending, and collection ID ascending as a deterministic final tie-break. There is no unrelated chronological fallback. Links use `getPostUrl`, preserving explicit historical URLs and Bangkok-time permalink calculation. Automatic matches need no frontmatter or taxonomy changes.

## Hand-picked related posts

A post can name related posts in its frontmatter, in the order they should appear:

```yaml
related:
  - 2026/11/samui-november-unter-wasser
  - 2005/01/auf-in-die-welt
```

Each entry is a post ID: the post's folder path under `src/content/posts/`, without `index.md`. The schema stores it as an Astro `reference('posts')`. The list holds at most four entries. Hand-picked posts are shown first, then taxonomy matches fill the remaining places up to four, without repeating a hand-picked post. The relation is one-way: the named posts do not link back unless they list this post too.

Astro's `reference()` does not check that the post exists, so `src/utils/related-posts-manual.ts` does. An entry fails when it is not a post ID, names the post itself, is listed twice, or names a digital relic (relics are never promoted, the same rule as for automatic matches). `npm run validate:related-posts` (part of `npm run validate`) reports these problems before a build. The build applies the same rules while it generates post routes and stops with the same message. In `npm run dev`, every post page shows that error until the entry is fixed.

For manual verification, open the event archives for [the 2014 military coup](https://samui-samui.de/archiv/ereignisse/militaerputsch-2014/), [the 2011 floods](https://samui-samui.de/archiv/ereignisse/hochwasser-thailand-2011/), and [the 2010 red-shirt protests](https://samui-samui.de/archiv/ereignisse/rothemden-proteste-2010/), then follow their post links. Check related links, absence of self-links, narrow-screen wrapping, keyboard focus, and both reader themes. This implements [#1684](https://github.com/davidsneighbour/samui-samui.de/issues/1684).
