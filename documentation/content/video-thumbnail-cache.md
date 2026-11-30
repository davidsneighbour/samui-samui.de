# Video thumbnail cache

YouTube and Vimeo embeds ([`youtube.md`](../components/youtube.md),
[`vimeo.md`](../components/vimeo.md), [`post-covers.md`](../components/post-covers.md))
show a poster image before a visitor clicks to load the real player. That
poster is a locally cached, git-committed file — never a live request to
`i.ytimg.com` or Vimeo's oEmbed API/CDN — so viewing a page with a video
embed never contacts YouTube or Vimeo. Only clicking (or activating) the
preview does, exactly as described in
[`datenschutzerklaerung.mdx`](../../src/pages/kleingedrucktes/datenschutzerklaerung.mdx).

## Storage

```text
src/assets/images/video-thumbnails/youtube/<11-character-id>.jpg
src/assets/images/video-thumbnails/vimeo/<numeric-id>.jpg
```

These files are committed to the repository, mirroring the equivalent
YouTube-only mechanism in the sibling `kollitsch.dev` project. There is no
build-time or dev-time network fetch for posters at all — if a file isn't
here, there is no poster for that video until the maintenance script below
has been run and its output committed.

`src/utils/video-thumbnails.ts` is the single resolver both consumers share:
`resolveLocalThumbnail(provider, videoId)` returns the matching
`ImageMetadata` (via an `import.meta.glob` over this directory) or
`undefined`.

## Consumers

* **Post covers** (`cover.type: youtube/vimeo` in frontmatter) —
  `src/utils/covers.ts` resolves `posterImage` from the cache, and
  `PostCover.astro` renders it through `astro:assets`' `<Picture>`
  (responsive `webp`/`jpeg`).
* **In-body embeds** (`<dnb-youtube videoid="...">` / `<dnb-vimeo
  videoid="...">` dropped directly into a post's Markdown body) — the
  `rehypeVideoPosters` plugin (`src/scripts/rehype/video-posters.ts`,
  registered in `astro.config.ts`) injects a plain `<img slot="poster">`
  referencing the same cached file's built asset URL.

If a video id has no cached thumbnail, the custom element shows a neutral black placeholder with the title and play button. It never fetches a poster from YouTube or Vimeo; the live-fetch fallback was removed in [#1789](https://github.com/davidsneighbour/samui-samui.de/issues/1789). A deleted video (the thumbnail URL returns 404) therefore keeps the placeholder for good. New posts should always run the fetch script (see below) before publishing, so the poster exists.

## Maintenance script

`src/scripts/content/fetch-video-thumbnails.ts` scans
`src/content/posts/**/*.md` for both `cover:` frontmatter and in-body
`<dnb-youtube>`/`<dnb-vimeo>` tags, and downloads any thumbnail that isn't
already cached:

```bash
npm run thumbnails:fetch              # fetch missing thumbnails for every id found in the project
node src/scripts/content/fetch-video-thumbnails.ts <videoId>          # fetch/refresh a single id (provider auto-detected: numeric = Vimeo, 11-character = YouTube)
node src/scripts/content/fetch-video-thumbnails.ts --force            # re-fetch all
npm run thumbnails:verify             # check every known id is still live/reachable, no download; exits 1 for persistent review candidates
npm run thumbnails:verify:list        # list broken videos from the last verify run, with post files and local post URLs
```

`thumbnails:verify:list` reads the stored observations in `src/data/video-media.json`. It makes no network requests and writes nothing, so run `npm run thumbnails:verify` first when you need fresh results. It lists every YouTube or Vimeo reference with the availability `unavailable` (HTTP 404/410) or `restricted` (HTTP 401/403). For each video, it shows the posts that still reference it, as repository paths and as URLs on the local dev server. The default origin is `https://192.168.1.201:4321` (`server.host` in `astro.config.ts`, Astro's default port, and HTTPS from mkcert). Change it with `--base`, for example `npm run thumbnails:verify:list -- --base=http://localhost:4321`. The command always exits 0, because it only reports.

YouTube downloads try `maxresdefault.jpg` → `sddefault.jpg` →
`hqdefault.jpg` in order, detecting and skipping YouTube's 120×90
placeholder image. Vimeo downloads go through the oEmbed API to find
`thumbnail_url`, then fetch those bytes directly. Both paths validate the
downloaded bytes are a real JPEG (magic-number check) before writing to
disk.

## Recovering broken videos

The repo-local `ss-video-recovery` skill (`.agents/skills/ss-video-recovery/SKILL.md`) works through the `thumbnails:verify:list` output one video at a time. Step 1 researches a single item and opens or updates a GitHub issue with the findings. Step 2 applies the option the owner chose: replace the video, link a working alternative, remove the embed with a preserved source comment and a `LostContent` note, or classify the post as a digital relic. A video is never re-uploaded or re-hosted unless its reuse rights are confirmed. On relics, the dead reference stays in the Markdown, because the site already hides confirmed-unavailable videos there. Such items stay in the list, and the skill skips them.

## Automation

* **`lint-staged`** (`package.json`) runs the fetch script whenever staged
  content under `src/content/**/*.{md,mdx}` changes, then stages
  `src/assets/images/video-thumbnails/` and `src/data/video-media.json`. Successful downloads preserve the local poster and historical metadata. Failed downloads retain existing files and are reported without blocking unrelated archive edits. The script formats `src/data/video-media.json` with Biome after each write, because lint-staged re-stages the file after its own Biome step.
* **`.github/workflows/check-video-thumbnails.yml`** runs
  `npm run thumbnails:verify` weekly and files/comments on a tracking issue
  for persistent confirmed unavailable observations. Metadata is retained in repository history; no post is automatically classified. See [Digital relics](digital-relics.md).

The Markdown poster plugin accepts both resolved image metadata and source-path imports from Astro’s configuration loader. It registers source paths with Astro’s local image pipeline so the built poster has a real local asset URL, rather than an empty image element. This was verified while replacing SoundCloud in [the media review](https://github.com/davidsneighbour/samui-samui.de/issues/1805).

## Digital relic lifecycle

The optional `relic` frontmatter property records an editorial review: `status: not-relic` or `status: relic`, a required `reviewed` calendar date, and an optional non-empty `note`. The `relic` state also requires one enumerated `reason`. Absence means unreviewed. See [Digital relics](digital-relics.md) for the full schema, publisher review and restoration commands, preserved media metadata, weekly checks, and candidate reports.
