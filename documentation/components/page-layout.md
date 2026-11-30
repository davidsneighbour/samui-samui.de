# Wide page layout

Set the boolean frontmatter option `wide-layout: true` for information pages with horizontal timelines or other content that needs more screen space. The default is `false`, preserving the existing `max-w-4xl` page shell. A wide shell uses the available viewport width below Tailwind's `xl` breakpoint (1280px) and 90% of the viewport from `xl`, with the usual page and card padding. The timeline can use that full inner width; reading text keeps the existing `--reading-measure`.

For a standalone MDX page, pass its frontmatter to `PageLayout`:

```mdx
---
title: Eine Zeitleiste
wide-layout: true
---

import PageLayout from '@layouts/PageLayout.astro';

<PageLayout frontmatter={frontmatter}>
  {/* Page content */}
</PageLayout>
```

Astro pages can use a frontmatter configuration object with the same keys, as in `src/pages/info/premierminister-thailands.astro`, or pass `wide-layout={true}` directly. `PageLayout` validates this setting with the shared boolean schema. A supplied frontmatter value takes precedence over the direct prop. Existing MDX pages that pass individual title/description props must also pass the new option or switch to passing the frontmatter object if they enable it.

Posts accept the same frontmatter field through their content collection schema; the post route passes it to `BlogPost`. The post prose renderer retains its normal reading measure, while diagrams and other full-width blocks can use the extended shell. This does not change blog-list previews, taxonomy layouts, legal layouts, or other custom layouts. Those require an explicit implementation if needed later.

`src/utils/page-layout.ts` owns the flag schema and main-container classes so the page and post shells cannot drift. The option rejects string values such as `"true"`; write a YAML boolean. The Infothek timeline opts in; `/info/` retains the normal width. Infothek remains absent from the main navigation until the owner requests its addition.
