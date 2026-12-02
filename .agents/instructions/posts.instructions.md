---
applyTo: "src/content/posts/**"
description: Editing rules for blog posts, including dates, language checks, citations, and publisher metadata
---

# Blog posts

## Dates in frontmatter

New or edited post frontmatter `date` and `lastmod` values MUST use this exact format:

```text
YYYY-MM-DDTHH:mm:ss+07:00
```

The format is zero-padded, 24-hour time, seconds required, no milliseconds, and an explicit `+07:00` offset. Preserve the actual instant when normalising a legacy timestamp: for example, `2012-01-24T17:31:43+00:00` becomes `2012-01-25T00:31:43+07:00`, not `2012-01-24T17:31:43+07:00`. Existing legacy timestamps with other offsets MAY remain when they are not being edited. The calendar model is in `post-dates.instructions.md`.

## Language checks

* `lint:spell` (cspell), `lint:orthography` (Vale house spelling), and `lint:grammar` (LanguageTool in Docker, started automatically) run in pre-commit on staged `src/content/**/*.md`. When an agent edits a post, it MUST fix that post's spelling, orthography, and grammar findings in the same change. Use `npm run check:language -- <files>` to run them directly.
* These checks are not part of `npm run check`, because the archive still has a large untriaged baseline (about 8.5k cspell hits). `npm run check:full` runs every check without stopping at failures for archive-wide clean-up.
* The house orthography is reformed ß/ss (`dass`) with traditional loanword spellings (`Photo`, `Graphik`, `selbständig`). Agents MUST NOT "correct" those loanwords to modern variants. See [German orthography and grammar](../../documentation/content/german-orthography-and-grammar.md).
* Markdownlint is intentionally scoped away from `src/content/**`: the 20-year archive is not held to the documentation ruleset.

## Citations

Source citations SHOULD use named Markdown footnotes following [source citations](../../documentation/content/source-citations.md). Prefer semantic `[^src-...]` identifiers over numeric `[^1]` identifiers for external source citations.

## Publisher metadata

Posts carry an optional `publisher` frontmatter block: repository-internal editorial metadata (for example `status: need-work`) that is never rendered. It lets a human or an agent tag part of the archive as a work queue. Manage it with `npm run publisher -- <command>` (`src/scripts/publisher.ts`) rather than hand-editing frontmatter across many files:

```bash
npm run publisher -- set status need-work --year=2005   # tag a batch
npm run publisher -- list --status=need-work             # find the queue
npm run publisher -- unset status --year=2005            # clear it
```

`set` and `unset` refuse to run without an explicit filter (`--all`, `--year`, `--path`, `--status`, `--tag`). See the script's header comment for the full filter and flag reference.

## Digital relics

For suspected digital relics, follow the [relic assessment section of `ss-review`](../skills/ss-review/SKILL.md#suspected-digital-relics) and the [digital relic lifecycle](../../documentation/content/digital-relics.md). Tentative wording such as "this might be a relic" requests assessment only. An explicit instruction to mark a post as a partial or complete relic approves that classification; do not request the same approval again. Preserve the source and surviving content, use the shared missing-content renderer, and keep anniversary curation a separate manual decision. Automated checks MUST NOT classify posts as relics. Existing post classifications require editorial approval.

## Commits

A commit that adds a new post MUST use `content(new): <summary>`. Only `feat` and `content(new)` bump the minor version (see `.release-it.ts`); a bare `content:` or any other `content(...)` scope is a patch release. The `commit-msg` hook (`src/scripts/lint-commit-type.ts`) rejects such commits.
