---
applyTo: "documentation/**"
description: Structure, language, and index rules for the documentation tree
---

# Documentation tree

* Add or update one focused Markdown file per feature or topic rather than mixing unrelated notes into a catch-all document.
* Documentation prose MUST be written in English. Literal German UI labels, slugs, frontmatter values, data examples, or quoted content MAY appear when they document the website's real German-language surface.
* Markdown prose paragraphs MUST NOT be hard-wrapped to an arbitrary column width such as 80 characters. Add manual line breaks only when Markdown structure, tables, list readability, or semantic separation requires them.
* Keep the tree sorted by topic:
  * `documentation/components/`: reusable component and rendering-surface notes, including YouTube, Vimeo, notices, tooltips, post covers, legacy image presentation, and blog-list preview components.
  * `documentation/features/`: user-facing website features such as search, archive browsing, maps, and the contact form.
  * `documentation/content/`: editorial content contracts, frontmatter models, taxonomy rules, citations, post paths, post dates, and migration notes.
  * `documentation/hosting/`: hosting, caching, deployment, and migration notes.
  * Keep repository process or assistant-operation notes directly in `documentation/` when they do not belong to one of those subcategories.
* `documentation/index.md` MUST list every documentation file with a short sentence about its purpose whenever files are added, moved, renamed, or removed.
