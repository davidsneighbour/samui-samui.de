---
applyTo: "package.json,package-lock.json,src/packages/**,.nvmrc,biome.jsonc,.markdownlint-cli2.jsonc,.vscode/**,.github/workflows/**,.release-it.ts"
description: Generated package manifest, version pins, Biome-only linting, and git hooks
---

# Toolchain and package manifest

## Generated `package.json`

`package.json` is generated, not hand-edited. `src/packages/generate-package.ts` (run through `npm run compile:package`) rebuilds it from `src/packages/**/*.jsonc` fragments. It keeps only a fixed set of identity fields (name, description, version, author, and similar) from the existing `package.json` and rebuilds everything else (`dependencies`, `scripts`, `simple-git-hooks`, `lint-staged`, and so on) from the fragments.

* To add a dependency or script, edit the relevant fragment under `src/packages/{build,linting,site}/*.jsonc` and regenerate. A direct edit to `package.json` will be overwritten.
* Fragment processing order is determined by glob, not strictly alphabetical. If two fragments define the same `scripts` or `devDependencies` key, the fragment processed later silently wins, so check for key collisions across fragments before adding one.
* `npm run validate:package` (part of `validate`, and run by lint-staged when `package.json` or a fragment is staged) fails when `package.json` differs from what the fragments generate, for example after a direct `npm install pkg@x` or a Dependabot bump. Fix drift with `npm run compile:package:update` (copies versions from `package.json` into the fragments) or by editing the fragments and running `npm run compile:package`.

## Version pins

* Node.js 26 is the required runtime major. Keep `.nvmrc`, the generated `package.json` engine (`^26.0.0`), lockfile metadata, and CI aligned. This is a fixed project requirement, not a temporary LTS-policy exception; do not select a different major without an explicit decision. Runtime engine edits belong in `src/packages/build/package.jsonc`.
* Astro is pinned to major version 7 (7.x). Do not bump to a newer Astro major without checking that integrations such as `@astrojs/mdx`, `@astrojs/react`, `@astrojs/check`, and `@astrojs/markdown-remark` support it.
* TypeScript is pinned to the latest 6.x line supported by `@astrojs/check`. TypeScript 7 is not currently supported by `@astrojs/check@0.9.9`, whose peer dependency is `typescript@^5.0.0 || ^6.0.0`.

## Linting and formatting

* `biome.jsonc` extends `@dnbhq/biome-config`. Keep its `$schema` version in sync with the installed `@biomejs/biome` version, or `biome check` hard-fails on version mismatch. Run `biome migrate --write` after bumping Biome.
* The `lint-staged` JSON pattern excludes `package.json` and `package-lock.json` (`**/!(package|package-lock).json`): `package.json` ordering is owned by fixpack during package generation, and the lockfile stays npm-owned.
* `biome.jsonc` intentionally excludes `.vscode/**`. If `lint-staged` hands `biome check --write` an explicit path that resolves to zero processable files, Biome treats that as a hard error ("No files were processed"), so keep staged JSON globs aligned with Biome's file exclusions when broadening them.
* Quality-gate script names follow [quality gates](../../documentation/quality-gates.md): `check` is the non-mutating umbrella, `lint` is static analysis, `validate` is strict contracts, `test` is behavioural correctness, and mutating commands use explicit names such as `format`, `lint:*:fix`, `*:write`, or `*:update`.

## ESLint and Prettier

ESLint and Prettier are not part of this toolchain; Biome fully replaces both. If an agent finds either one anywhere in this repository (a config file such as `.eslintrc*`, `.prettierrc*`, or `prettier.config.*`, a `package.json` or fragment dependency, a `.vscode/settings.json` formatter binding or code action such as `source.fixAll.eslint`, a CI step, or a recommended or installed editor extension such as `dbaeumer.vscode-eslint` or `esbenp.prettier-vscode`), treat it as a regression, stop, and flag it to the user. Do not work around it or extend it.

This guards against a failure that already happened: with no explicit `editor.defaultFormatter` pinned to `biomejs.biome` per language, VS Code fell back to a Prettier-flavoured formatter on save and produced double-quoted output that diverged from what the Biome-driven git hooks enforce. See the per-language `editor.defaultFormatter` entries in `.vscode/settings.json` and `unwantedRecommendations` in `.vscode/extensions.json`.

## Git hooks

`simple-git-hooks` installs these hooks through the `prepare` script, which `npm install` runs:

* `pre-commit`: `lint-staged` against staged files (Biome and markdownlint, plus link, citation-date, spelling, orthography, and grammar checks for staged content), then a repository-wide `npm run format:check`, so script-written files such as `src/data/video-media.json` cannot reach a deploy unformatted.
* `commit-msg`: new posts need `content(new):`.

There is intentionally no `pre-push` hook: lint findings must not block pushes. Run `npm run check` manually before a deploy.

## Editor configuration

Editor and workspace configuration changes (for example `.vscode/settings.json`, including entries VS Code generates automatically such as `explorer.fileNesting.patterns`) MUST be committed like any other change rather than left as stray uncommitted diffs.
