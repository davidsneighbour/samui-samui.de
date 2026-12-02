---
applyTo: "DESIGN.md,PRODUCT.md,src/styles/**,src/components/**,src/layouts/**,src/pages/**/*.astro"
description: Design tokens, DESIGN.md upkeep, and Impeccable workflow for visual changes
---

# Design system

* [DESIGN.md](../../DESIGN.md) is the single source of truth for design tokens (colors, typography, spacing, radii, component variants). It follows the [design.md](https://github.com/google-labs-code/design.md) format. Agents MUST consult it before making any visual or design decision (choosing a color, a radius, a font weight, a spacing value, a new component variant) rather than picking values ad hoc or copying whatever a similar-looking component happens to use.
* Any change that adds, removes, or changes the value of a design token (editing `src/styles/theme.css`, the `cva` config in `src/components/ui/button.astro`, or any other token-bearing source) MUST update `DESIGN.md` in the same commit. A stale `DESIGN.md` is worse than no `DESIGN.md`.
* Before committing a `DESIGN.md` change, run `npx @google/design.md lint DESIGN.md` and address any `error`-level findings. Warnings MAY be accepted with a documented reason, as several already are in the file's "Colors" section.
* If a design decision is not covered by `DESIGN.md` (a wholly new pattern, not a variant of an existing token), extend `DESIGN.md` deliberately. Do not invent an undocumented one-off value in component code.

## Impeccable

* Read [PRODUCT.md](../../PRODUCT.md) for confirmed product context before design work.
* The comp-first preference in `.impeccable/config.json` applies to Codex landing-page and showcase work only. Other tools MUST NOT treat that value as an owner-approved workflow preference for their environment; ask if a workflow choice is needed. App screens and documents remain code-first. See [Impeccable workflow](../../documentation/impeccable.md).
* Detailed handling of `impeccable` hook findings is in `AGENTS.md`; it applies here without exception.
