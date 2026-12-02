---
applyTo: "src/**/*.astro,src/components/**/*.{ts,tsx},src/layouts/**,src/scripts/integrations/**"
description: View-transition script and CSS rules, and deterministic HTML output
---

# Astro runtime behaviour

## View transitions

Every page uses Astro's `<ClientRouter />` (view transitions), so navigation between pages is client-side DOM swapping, not a full page reload.

* A bare `<script is:inline>` that does its setup work (reading `localStorage`, attaching a click listener, and so on) only reliably runs on the first page load of a session. After a later view-transition navigation, Astro does not re-run it, so elements it wired up lose their listeners or revert to their default state (for example, a dismissed banner reappears), even though the same markup works on a hard refresh.
* Any `is:inline` script that touches per-page DOM (not only a one-time global side effect) MUST add `data-astro-rerun` so it re-executes after every transition. See [Astro script re-execution](https://docs.astro.build/en/guides/view-transitions/#script-re-execution).
* CSS needed by a client-side custom element belongs in the component's frontmatter as a normal Astro stylesheet import, which Astro tracks and waits on during a swap. Do not put it in a side-effect import inside a `<script>` tag: that runs only once and is not part of what the swap waits for, so the element can render unstyled for a moment after navigation.

## Deterministic builds

HTML MUST build deterministically. Do not emit random ids, build timestamps, or other per-build values into pages. Selective cache purging compares file checksums between releases, and one random id in a shared component turns every deploy into a full purge. See [deterministic builds](../../documentation/hosting/caching.md#deterministic-builds).
