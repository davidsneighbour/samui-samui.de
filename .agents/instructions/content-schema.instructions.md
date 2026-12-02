---
applyTo: "src/content.config.ts,src/content/**/_index.md,documentation/content/frontmatter-variables.md"
description: Keep the frontmatter property index in step with the content schema
---

# Content schema and frontmatter index

[`documentation/content/frontmatter-variables.md`](../../documentation/content/frontmatter-variables.md) MUST stay the index of every supported content frontmatter property. Any change that adds, removes, renames, or changes the meaning, default, or type of a frontmatter property MUST update that index in the same change set and link to the focused documentation that owns the detailed contract.

Collections are defined in `src/content.config.ts`. The overview of collections and routes is in `.agents/references/site-architecture.md`.
