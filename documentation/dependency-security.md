# Dependency security maintenance

Review both `npm audit --json` and GitHub Dependabot alerts. The two sources can differ while advisory metadata and GitHub's dependency graph update. An npm affected-package count includes dependent packages as well as the libraries with the underlying advisories; do not count each affected parent as a separate vulnerability.

## Package sources

The root manifest is generated from `src/packages/**/*.jsonc`. Dependency versions and overrides belong in those fragments. Keep every fragment defining the same dependency aligned, including duplicate React and type dependencies. Before regeneration, compare the fragments with the current manifest so an earlier direct manifest update is not silently undone. Run `npm run compile:package` after editing the fragments. `npm run validate:package` fails when the manifest and the fragments differ; it runs in `npm run validate` and in pre-commit when `package.json` or a fragment is staged. After a direct manifest update, run `npm run compile:package:update` to copy the versions into the fragments.

Use compatible patch and minor upgrades first. Inspect `npm audit fix --dry-run` before applying fixes. Do not treat `npm audit fix --force` as a safe remediation: it can suggest obsolete parent releases or incompatible major-version changes.

## Security update

On 6 October 2026, [the maintenance issue](https://github.com/davidsneighbour/samui-samui.de/issues/1742) tracks this update. The audit went from 20 distinct advisory IDs to four, and from 77 affected packages to 26. No critical findings remain in the local lockfile. The remaining affected-package counts are four low, two moderate, and 20 high; these include the downstream effects of the four advisories below.

| Package | Previous version | Patched version | Resolution |
| --- | --- | --- | --- |
| `brace-expansion` | 5.0.9 | 5.0.12 | Compatible lockfile update. |
| `fast-uri` | 3.1.6 / 4.1.3 | 3.1.8 / 4.2.1 | Compatible updates on each release line. |
| `fastify` | 5.12.1 | 5.12.5 | Compatible lockfile update. |
| `http-cache-semantics` | 4.2.0 | 4.3.0 | Compatible lockfile update; GitHub's initial advisory snapshot did not yet list the patched version. |
| `js-yaml` | 5.2.2 | 5.4.3 | Update the existing global override. |
| `proxy-addr` | 2.0.7 | 2.0.8 | Compatible lockfile update. |
| `smol-toml` | 1.8.0 | 1.9.0 | Add a same-major override because `markdownlint-cli2` pins 1.8.0 exactly. |

The existing `get-uri` / `basic-ftp` and `release-it` / `undici` overrides are retained in the fragments so regeneration preserves their earlier security fixes. Check parent releases before removing any override, and rerun the audit, quality gate, and production build afterwards.

## Override update

On 9 October 2026, two of the four advisories that the 6 October update left open received overrides in `src/packages/build/package.jsonc`. Both cross the parent's declared range, so each was checked for compatibility before it was added.

| Package | Previous version | Override | Compatibility evidence |
| --- | --- | --- | --- |
| `katex` | 0.16.47 | `0.18.2` (global) | `markdownlint` imports only the `math` syntax extension from `micromark-extension-math`. KaTeX is used only by that package's HTML extension (`lib/html.js`), which `markdownlint` never loads, so KaTeX code does not run. `markdownlint` is the only consumer of `katex` in the tree. |
| `postcss-selector-parser` | 6.0.10 | `7.1.6` (scoped to `@tailwindcss/typography`) | The CSS that the typography plugin generates for `prose`, its size and `invert` variants, element modifiers, and `not-prose` is byte-identical with 6.0.10 and 7.1.6 (compiled with the Tailwind `compile` API before and after the change). |

Remove each override when its parent declares a patched version: `micromark-extension-math` accepting KaTeX 0.18.2 or later, or `@tailwindcss/typography` depending on `postcss-selector-parser` 7.1.6 or later.

The same update also aligned the fragments with the manifest. Earlier direct manifest updates (for example `astro` 7.3.8 and `maplibre-gl` 6.13.0) had not reached the fragments, so `npm run compile:package` would have downgraded 15 packages. The fragments now carry the committed versions.

## Unresolved advisories

None since 24 December 2026: `npm audit` reports no findings. When a finding cannot be fixed, list it here with its advisory, its tracking issue, and the current limit.

Fixed local lockfile findings can remain open on GitHub until the committed lockfile reaches the default branch and GitHub refreshes its dependency graph. Do not dismiss those alerts to make the dashboard appear clean.

## Resolved by removal

`node-forge` 1.4.0 ([GHSA-86w9-cpqp-85rv](https://github.com/advisories/GHSA-86w9-cpqp-85rv), [tracking issue](https://github.com/davidsneighbour/samui-samui.de/issues/1744)) had no patched release. It came only through `netlify-cli` → `@netlify/images` → `ipx` → `listhen`, and it left the tree when the [Netlify clean-up](https://github.com/davidsneighbour/samui-samui.de/issues/1784) removed `netlify-cli` (`npm ls node-forge` is empty since 9 October 2026).

`deepmerge` 4.3.1 ([GHSA-gcqx-w48m-w2h4](https://github.com/advisories/GHSA-gcqx-w48m-w2h4), [tracking issue](https://github.com/davidsneighbour/samui-samui.de/issues/1856)) came only through the nested `@react-email/render` 2.0.6 in `@react-email/components`. It left the tree in December 2026, when an override moved that nested renderer to 2.3.2.

## Validation

The production build, strict validation, and all 267 tests passed with the updated dependencies. The full `npm run check` stops at existing formatting failures in 26 Astro files; a separate lint run also identifies three existing heading failures. The owner accepted this known failure for the security commit. [The quality-gate follow-up](https://github.com/davidsneighbour/samui-samui.de/issues/1747) tracks correcting these files.

## November 2026 dependency alignment

The November update uses Astro 7.4.11, Wrangler 4.160.1, and Biome 2.6.6. The package fragments carry the same dependency versions as the generated manifest, including dependencies defined in more than one fragment. `biome.jsonc` uses the matching 2.6.6 schema. Node remains on major 26, and TypeScript remains on the supported 6.x line.

Biome's scope excludes Markdown, MDX, and YAML files to retain the existing tool split after the upgrade adds support for those formats. Markdown remains checked by markdownlint; YAML includes deliberately invalid parser fixtures and is not reformatted as part of dependency maintenance.

The notice override test uses the canonical `triangle-exclamation-point` icon name from Lucide 1.72.0's node registry; `triangle-alert` remains an SVG alias but is not a node-registry key in that release.

## November security follow-up

A source-fragment override pins `markdown-it` to 15.0.3 across the linting toolchain. This replaces `markdownlint-cli2` 0.23.3's exact 15.0.1 pin and addresses [GHSA-r7fv-28h4-cvq7](https://github.com/advisories/GHSA-r7fv-28h4-cvq7), [GHSA-vfgh-jcmw-g37q](https://github.com/advisories/GHSA-vfgh-jcmw-g37q), and [GHSA-gfr2-rv44-r23c](https://github.com/advisories/GHSA-gfr2-rv44-r23c). The other installed linting consumers already use 15.0.3. The override and generated lockfile must remain aligned; verify with `npm ls markdown-it --all` and `npm audit`.

The local audit on 12 November 2026 reported four low-severity affected packages in the single remaining deepmerge advisory chain, with no high or critical findings. The direct renderer version does not replace the components package's exact nested renderer dependency. Keep that chain unchanged until a compatible upstream fix is available.

Biome remains at 2.6.6 because the 2.6.7 wrapper was published without an available matching Linux binary at the time of verification; see [the blocked update](https://github.com/davidsneighbour/samui-samui.de/issues/1857). TypeScript 7 remains excluded by the project's TypeScript 6 policy and the installed Astro check peer range.

## December 2026 update

This update takes `npm audit` from 21 affected packages to none. It uses Astro 7.5.2, Wrangler 4.175.0, Biome 2.6.11, and Vite 8.4.4. Versions follow the 7-day cooldown from `.github/dependabot.yml`, so some packages stay one patch release behind the newest version. TypeScript stays on 6.x, and `glob` stays on 14.x because version 15 is a major update.

Biome 2.6.11 keeps a type alias union on one line when it fits the line width. This reformatted 12 source files without a change in behaviour.

### Overrides that cross a parent's range

| Package | Override | Reason | Compatibility evidence |
| --- | --- | --- | --- |
| `tar` | `8.1.9` (global) | `@vvago/vale` asks for `^7.5.15`, and most `tar` advisories have no 7.x fix. | `@vvago/vale` is the only consumer. Its postinstall script downloaded and extracted Vale 3.25.1 with `tar` 8.1.9, and the binary is byte-identical. |
| `css-select`, `css-what` | `7.0.0`, `8.1.0` (scoped to `svgo`) | `svgo` 4.1.0 asks for `^6.0.0` and `^7.0.0`. This also brings in the patched `domutils` 4.1.2. | SVGO output for all 52 tracked SVG files, and for a sample with complex selectors, is byte-identical. |
| `htmlparser2` | `12.0.0` (scoped to `html-to-text`) | `html-to-text` 10.0.1 asks for `^10.1.0`, which uses the vulnerable `domutils` 3.x. | The HTML and plain text of three contact emails are byte-identical. |
| `@react-email/render` | `2.3.2` (scoped to `@react-email/components`) | `@react-email/components` 1.0.12 pins 2.0.6, which uses `deepmerge` 4.3.1. | Same contact email comparison. |
| `postcss-selector-parser` | `7.1.8` (scoped to `@tailwindcss/typography`) | Raises the earlier 7.1.6 override to the patched release. | The CSS for all `prose` sizes, `invert`, and element modifiers is byte-identical. |

Remove each override when its parent accepts the patched version.

### Removed overrides

The overrides for `@opentelemetry/api`, `toml`, `markdownlint-rule-title-case-style`, `get-uri` / `basic-ftp`, `release-it` / `undici`, `js-yaml`, `markdown-it`, and `smol-toml` are gone. The package is no longer in the tree, or its parents now ask for a patched version themselves. The `js-yaml` and `smol-toml` overrides had started to hold their parents below the version that they ask for.

## January 2027 update

This update installs all patch and minor releases available on 1 January 2027, among them Astro 7.5.8, Wrangler 4.177.0, Biome 2.6.12, and Vite 8.4.6, and keeps `npm audit` at zero findings. By owner decision it does not wait for the 7-day cooldown; Astro, `@astrojs/react`, Lucide, `hastscript`, `simple-icons`, `unified`, `vfile`, and `@react-email/render` were less than seven days old.

`glob` is now on 15.x, because two advisories ([GHSA-ph72-6qx5-m2gq](https://github.com/advisories/GHSA-ph72-6qx5-m2gq), [GHSA-w4g8-mp59-hhc3](https://github.com/advisories/GHSA-w4g8-mp59-hhc3)) are fixed only there. It returns files in no fixed order, so sort the result when the order matters. TypeScript stays on 6.x until `@astrojs/check` accepts version 7 ([tracking issue](https://github.com/davidsneighbour/samui-samui.de/issues/927)).

Override changes:

| Package | Override | Reason |
| --- | --- | --- |
| `ws` | `8.23.4` (global, new) | `miniflare` pins 8.23.1, which has four advisories. Remove the override when `wrangler` brings a patched version. |
| `tar` | `8.2.4` (global, was `8.1.9`) | Fixes [GHSA-q375-c72j-q2hj](https://github.com/advisories/GHSA-q375-c72j-q2hj). |
| `@react-email/render` | `2.3.3` (scoped to `@react-email/components`, was `2.3.2`) | Keeps the override equal to the direct dependency. |

After a change to a scoped override, npm can keep the old nested package in the lockfile without an error, and `npm audit` can miss it. Here, `@react-email/render` 2.0.6 and `deepmerge` 4.3.1 had returned that way. Check with `npm ls --all`, which reports such a package as `invalid`.
