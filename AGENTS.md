# AGENTS.md

Instructions for any AI coding agent working in this repository. This file is the canonical entry point. Terminology follows [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119): MUST/MUST NOT are absolute requirements, SHOULD/SHOULD NOT are strong recommendations that MAY be overridden with a documented reason, MAY is optional.

## Project

This repository is an Astro static site (`output: 'static'`) at [https://samui-samui.de](https://samui-samui.de), a German-language blog with a 20-year archive. A DreamHost static origin serves it behind the Cloudflare cache, with a Cloudflare Worker for `/api/*`.

* The live site is the reference for expected behaviour. When a change's effect is unclear from the code alone, compare local output against the live site rather than guessing.
* Stack: Node.js 26, Astro 7, TypeScript 6, Tailwind CSS v4 (`@tailwindcss/vite`, no Bootstrap or SCSS), and Biome. Do not change these majors without an explicit decision. ESLint and Prettier are not part of the toolchain: if you find either anywhere, stop and flag it to the owner. Details are in `toolchain.instructions.md`.
* The Astro config is `astro.config.ts` (TypeScript), not `.mjs`, per explicit owner preference.

## Scoped instructions

Files below `.agents/instructions/` have the same authority as this file when their `applyTo` pattern matches. Before you create, edit, or review files that match a pattern below, read the matching file. More than one file can apply.

| Files | Read |
| --- | --- |
| `DESIGN.md`, `PRODUCT.md`, `src/styles/**`, `src/components/**`, `src/layouts/**`, `src/pages/**/*.astro` | [design-system](.agents/instructions/design-system.instructions.md) |
| `src/**/*.astro`, `src/components/**/*.{ts,tsx}`, `src/layouts/**`, `src/scripts/integrations/**` | [astro-runtime](.agents/instructions/astro-runtime.instructions.md) |
| `src/content/posts/**` | [posts](.agents/instructions/posts.instructions.md) |
| `src/content/{posts,personen,orte,ereignisse,themen}/**` | [taxonomies](.agents/instructions/taxonomies.instructions.md) |
| `src/utils/dates.ts`, `src/pages/**`, `src/scripts/**`, `src/content.config.ts`, `src/components/features/**` | [post-dates](.agents/instructions/post-dates.instructions.md) |
| `src/content.config.ts`, `src/content/**/_index.md`, `documentation/content/frontmatter-variables.md` | [content-schema](.agents/instructions/content-schema.instructions.md) |
| `package.json`, `package-lock.json`, `src/packages/**`, `.nvmrc`, `biome.jsonc`, `.markdownlint-cli2.jsonc`, `.vscode/**`, `.github/workflows/**`, `.release-it.ts` | [toolchain](.agents/instructions/toolchain.instructions.md) |
| `src/components/ui/map*`, `src/config/maps.ts`, `src/data/map-points.*`, `ContactMap.tsx`, `src/components/features/life-timeline/**` | [maps](.agents/instructions/maps.instructions.md) |
| `src/pages/timeline.astro`, `src/components/features/life-timeline/**`, `src/data/life-timeline.*`, `src/config/life-timeline.ts` | [life-timeline](.agents/instructions/life-timeline.instructions.md) |
| `public/.htaccess`, `wrangler.jsonc`, `src/workers/**`, `src/scripts/deploy/**`, `.env.example`, `documentation/hosting/**` | [hosting](.agents/instructions/hosting.instructions.md) |
| `src/components/content/embeds/**` | [video-embeds](.agents/instructions/video-embeds.instructions.md) |
| `src/components/features/analytics/**`, `src/components/layout/footer/Footer.astro` | [analytics](.agents/instructions/analytics.instructions.md) |
| `.agents/skills/**`, `.agents/config.toml`, `.claude/skills/**` | [repo-skills](.agents/instructions/repo-skills.instructions.md) |
| `.posthaste.toml`, `.posthaste/**` | [posthaste-images](.agents/instructions/posthaste-images.instructions.md) |
| `documentation/**` | [documentation](.agents/instructions/documentation.instructions.md) |

## Task references and skills

Load these only when the task needs them:

* Overview of routes, content collections, integrations, or path aliases: [site architecture](.agents/references/site-architecture.md).
* Creating, triaging, labelling, or closing GitHub issues, or reconciling `PROJECT.md` and `TODO.md`: [GitHub issues](.agents/references/github-issues.md).
* Hosting, caching, headers, redirects, or the API, even before you know which files change: [hosting architecture](documentation/hosting/architecture.md).
* Launch-readiness, technical SEO, or accessibility review of [https://samui-samui.de](https://samui-samui.de) or a local preview: the `gazetteer-audit` skill.
* Samui-specific editorial and content work: the repo-local `ss-*` skills in `.agents/skills/` (for example `ss-review` for post review and suspected digital relics).

## Universal rules

### Privacy and third-party requests

A page view MUST NOT load images, scripts, fonts, or frames from third-party hosts unless the privacy policy (`src/pages/kleingedrucktes/datenschutzerklaerung.mdx`) names that host. Store such files locally instead. If a change adds a new third-party request, update the privacy policy in the same change set.

### Content preservation and permanent deletion

Agents MUST follow [content preservation](documentation/content/content-preservation.md). Published posts MUST NOT be permanently deleted, removed from routing, or emptied without two separate, explicit owner approvals: first for the identified proposal (title, permalink, source file, and why restoration or relic classification is unsuitable), then for the final scope after that first approval. The initial deletion request, general implementation approval, silence, automated checks, and relic status count as neither approval. Before both approvals, agents MUST preserve the content. This applies to bulk operations, migrations, automation, and clean-up.

### Impeccable hook findings

Agents MUST treat every `impeccable` hook finding as authoritative by default and fix it, unless the flagged pattern is already documented as an accepted exception in `DESIGN.md` or another committed, explicit override. "This predates my change", "it matches another component", and "it looks intentional" are not documented overrides. If a flagged pattern really is intentional going forward, capture it as a durable exception (a `DESIGN.md` entry, or an `/impeccable hooks ignore-*` config change made after the owner explicitly confirms it) rather than as a one-off judgement in the response.

### Documentation

* Feature and topic documentation MUST live in `documentation/`.
* When adding or editing a feature, agents MUST update the matching `documentation/` file in the same change set. If no matching document exists, create one as part of the feature work.
* Markdown prose paragraphs MUST NOT be hard-wrapped to a fixed column width.

### Change tracking

* Every change MUST be committed; uncommitted work MUST NOT be the end state of a task. This repository has a single developer (the owner), so agents MUST commit finished work autonomously, without asking before the commit itself.
* Every commit MUST reference the GitHub issue it addresses (for example `closes #123` or `see #123`) and explain why the change was made, not only what changed.
* Every commit message MUST use the Conventional Commits format consumed by release-it and conventional-changelog: `<type>(optional-scope): <imperative summary>`. Use the type that matches the release and changelog meaning of the change. Common local types: `content`, `feat`, `fix`, `instructions`, `docs`, `test`, `refactor`, and `chore`. Examples: `content(fix): mark Textpattern review queue` and `instructions: require conventional commit messages`. New posts need `content(new):` (see `posts.instructions.md`).
* Every open point of work (bug, follow-up, decision, question) MUST be tracked as a GitHub issue. Ideas that are not yet actionable MAY live in the local `TODO.md` until they are refined.
* When an agent writes an issue number anywhere except a commit message, it MUST link to the issue, for example [#123](https://github.com/davidsneighbour/samui-samui.de/issues/123). In commit messages a bare `#123` is enough, because GitHub links it and a Markdown link renders as literal text in `git log`.

## Commands

```bash
npm install                  # install dependencies; also installs git hooks
npm run dev                  # astro dev --verbose
npm run build                # validate, social images, astro build --timings (includes Pagefind), then the Ahrefs audit sample
npm run build:ogimages       # social images of posts and pages (missing and outdated only)
npm run preview              # astro preview
npm run validate             # strict project, content, and type contracts
npm run validate:content     # astro check on its own
npm run validate:taxonomies  # taxonomy contracts after taxonomy-related content changes
npm run check                # non-mutating quality gate: format:check + lint + validate + test
npm run check:full           # check plus archive-wide spelling, orthography, grammar, and link checks
npm run check:language -- <files>  # spelling, orthography, and grammar for the given posts
npm run lint:fix             # safe autofixes: Biome + markdownlint
npm run compile:package      # regenerate package.json from src/packages/**/*.jsonc, then npm install
npm run deploy               # build, upload, deploy Worker if changed, purge cache, smoke test
npm run release              # release-it --config .release-it.ts --ci
npm run release:dry          # release-it dry run, no git or GitHub side effects
```
