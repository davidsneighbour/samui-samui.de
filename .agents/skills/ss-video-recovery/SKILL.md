---
name: ss-video-recovery
description: Recover, replace, remove, or retire one broken YouTube or Vimeo video from the `npm run thumbnails:verify:list` output for samui-samui.de. Two steps with a stop in between. Step 1 takes exactly one list item, researches it (archived watch page, uploader, licence terms, surviving copies, alternative uploads, sources for the post's claims), and reports findings and options without editing the post. Step 2 runs only after the owner chooses an option, and replaces the video, removes it with a preserved record, adds notes and citations, or applies the approved relic classification.
---

# ss-video-recovery

Handle exactly one broken video reference per run. Never batch. Resolve paths against the repository root.

The skill has two steps. Step 1 is research only. Step 2 is implementation and runs only after the owner has chosen what to do with the step 1 findings. Stop after step 1 and wait. A request such as "recover the next video" starts step 1. A reply that picks an option (for example "do B" or "mark it as a partial relic") starts step 2 for the same item.

Read these before step 2, and before step 1 if the post may be a relic:

* [Digital relics](../../../documentation/content/digital-relics.md)
* [Lost content](../../../documentation/components/lost-content.md)
* [Content preservation](../../../documentation/content/content-preservation.md)
* [Source citations](../../../documentation/content/source-citations.md)
* [Video thumbnail cache](../../../documentation/content/video-thumbnail-cache.md)

The [suspected relic guidance in `ss-review`](../ss-review/SKILL.md#suspected-digital-relics) owns the relic assessment rules. Follow it; do not restate a different contract here.

## Step 1: pick one item and research it

### 1.1 Select the item

1. Run `npm run thumbnails:verify:list`. It reads `src/data/video-media.json` and makes no network requests. Do not run `npm run thumbnails:verify` just to make a video fail again; run it only when the owner asks for fresh observations or the list says references were never checked.
2. If the owner named a video ID or post, use that item. Otherwise take the first item in the list that is not already handled.
3. An item is already handled when every listed post has `relic.status: relic` (a relic keeps its dead reference on purpose, see step 2) or an open GitHub issue already holds a decision for it. Search issues with `gh issue list --state all --search "<video-id>"`.
4. Record the list line: provider, ID, availability (`unavailable` or `restricted`), consecutive failures, last checked, last available, post files, and local URLs.

### 1.2 Collect what the repository knows

* Read the whole post: frontmatter (`cover`, `relic`, `themen`, `publisher`) and every body embed (`<dnb-youtube videoid="…">`, `<dnb-vimeo videoid="…">`).
* Read the `video-media.json` entry: last known title, author, description, publication date, and the cached thumbnail path.
* Check whether a poster exists under `src/assets/images/video-thumbnails/<provider>/`.
* Read the post history with `git log --follow -p -- <file>` for earlier captions, titles, or links to the video. Many covers were body embeds before the July 2026 cover migration; note where the video originally sat. Old WordPress versions may also name a local preview image (`/wp-content/imagecache/<id>-hqdefault.jpg`), which is worth a CDX lookup.
* Note what the post text says about the video, and which claims depend on it.

### 1.3 Confirm the status once

Make one direct check, not a series:

```bash
curl -sS "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=<id>" -w ' [%{http_code}]'
curl -sS "https://vimeo.com/api/oembed.json?url=https://vimeo.com/<id>" -w ' [%{http_code}]'
```

404 or 410 means gone. 401 or 403 (`restricted`) can mean private, embedding disabled, or age-restricted. For a restricted video, find out which before you treat it as lost: a video that only has embedding disabled can still be linked. The watch page tells you: fetch it and read `"playabilityStatus":{"status":…}` and its `reason` (`LOGIN_REQUIRED` with "Private video" means private). The owner's own login does not help with a private video unless the uploader shared it.

### 1.4 Search the archives

Ask the Wayback Machine CDX API for every URL form of the video:

```bash
curl -sS --get --data-urlencode 'url=youtube.com/watch?v=<id>' --data-urlencode 'output=json' 'https://web.archive.org/cdx/search/cdx'
```

Also try `youtu.be/<id>`, `youtube.com/embed/<id>`, and for Vimeo `vimeo.com/<id>`. Fetch the earliest capture with status 200 in raw form (`https://web.archive.org/web/<timestamp>id_/<original-url>`) and extract:

* title, uploader name, channel ID, and publication date (`<meta name="title">`, `itemprop="channelId"`, `itemprop="datePublished"`, `"author"`);
* the full description (`id="eow-description"` on older pages), including licence or reuse terms such as "NO RE-UPLOAD", "NO REUSE", or a licensing agency.

For YouTube, check whether the Wayback Machine holds the video file. Request headers only; do not download the video unless the owner asks:

```bash
curl -sSI -L 'https://web.archive.org/web/2/http://wayback-fakeurl.archive.org/yt/<id>'
```

`content-type: video/mp4` with a length means a copy exists. Note the size and, if known, the duration.

Also check the Wayback captures of the post itself (`samui-samui.de/<yyyy>/<mm>/<slug>*`). Older versions of the site sometimes show an embed title or a link that the current source no longer has.

### 1.5 Search the web

Search for the video ID, the archived title, the uploader, and the event or subject, on YouTube and on Vimeo. Check every candidate's publication date against the post date: a video published after the post cannot be the one it embedded. Look for:

* the same video re-uploaded by the original uploader or rights holder (preferred replacement);
* another legitimate upload of the same footage or event, for example by a news channel, and check it with oEmbed;
* articles that embedded or reported on the video (they may still embed a working video, and they can serve as sources);
* reliable reporting that supports the post's factual claims, for a source footnote.

Do not use UK tabloid media (for example Daily Mail, The Sun, Mirror, Express, Metro, Daily Star) as sources or as replacement videos; the owner rejected them. Prefer the original uploader, Thai media, wire services, and established newspapers or broadcasters. Record the URL, publisher, title, and publication date of each useful source. Verify dates from the page itself (`datePublished`, `article:published_time`, JSON-LD, or the visible date). Many news sites answer scripted requests with a Cloudflare challenge (`<title>Just a moment...`). Then fetch the raw Wayback copy instead: `https://web.archive.org/web/<year>id_/<url>`.

For a widely filmed event, collect candidate IDs from the embeds in contemporary news articles (search the raw HTML for `youtube.com/embed/<id>`), then check each with oEmbed and read the watch page for `publishDate`, `lengthSeconds`, `playableInEmbed`, and `shortDescription` (for reuse terms). Also check the post's own external links: a dead link may have a Wayback copy, and old news articles often name the original uploader.

If nothing names the video, try to identify the clip from what the post says about it (event, place, date) and compare the details. Report a possible match as unverified, list what fits and what does not, and ask the owner: they may recognise the clip. Never present a guessed identity as fact.

### 1.6 Assess the post without the video

* Does the text stand on its own? What exactly is lost?
* Is the post a relic candidate? Recommend `not-relic`, `relic` with `extent: partial`, or `relic` with `extent: complete`, following the `ss-review` relic guidance. One missing video does not make a post a relic on its own.

### 1.7 Track it and report

Every open decision needs a GitHub issue. Reuse an existing issue for the video if there is one. Otherwise create one with labels `type:content`, `status:confirmed`, `prio:low`, and `meta:question`. Put the findings, evidence links, and options in the body. Link the issue in the report as `[#123](https://github.com/davidsneighbour/samui-samui.de/issues/123)`.

Then report to the owner and stop. The report contains:

* the item (ID, post, local URL, list status);
* what was checked, with a confidence label for each finding: verified, inference, or unverified;
* the original uploader, title, date, and licence terms, when found;
* surviving copies and working alternatives, each with its availability and embedding status;
* sources for the post's claims;
* the options below that apply, with one recommendation and the reason for it;
* the open decision, phrased as one question.

Do not edit the post, `video-media.json`, or relic metadata in step 1.

### Options to offer

| Option | Use when | What step 2 does |
| --- | --- | --- |
| A. Replace | The original uploader or rights holder re-uploaded the same video, or another legitimate upload shows the same content and is embeddable. | Swap the ID in the cover or embed. Preserve the old ID in a source comment. Fetch the new poster. |
| B. Link instead | A working video exists, but it cannot be embedded or is only part of an article. | Remove the dead embed, keep a preserved record, and link the working video or article in the text. |
| C. Remove with a note | Nothing usable survives and the post stays a normal post. | Remove the dead embed, keep a preserved record, mark the gap with `LostContent`, and link the archived watch page. |
| D. Classify as a relic | The owner decides the loss makes the post a partial or complete relic. | Keep the dead reference in place (the site hides it), add `LostContent` and links, and apply the relic review with the publisher command. Can combine with B. |
| E. Leave unchanged | The status is inconclusive (restricted, unknown, or a one-off failure), or recovery is still pending. | Nothing. Record the reason in the issue. |

Never offer to re-upload or re-host a video unless the rights are confirmed and documented. A copy on the Wayback Machine does not grant reuse rights. Treat "no re-upload" or "no reuse" terms as a refusal.

## Step 2: apply the owner's decision

Start only after the owner chose an option for the item from step 1. An instruction to classify the post as a relic is the editorial approval for that classification; do not ask for it again. If the evidence calls for a materially different classification, present that decision before you apply it.

### Common rules

* Keep the title, publication date, permalink, surviving text, and attribution.
* Preserve every removed video reference in a non-rendered HTML comment in the post: the old frontmatter or tag data, uploader, original title, upload date, and the issue number. Do not nest comments.
* Never write the literal `<dnb-youtube` or `<dnb-vimeo` tag inside a preserved comment. The reference parser (`src/utils/video-references.ts`) matches those tags anywhere in the file, including in comments. Describe the old embed in words, or write the frontmatter form (`cover:` / `type:` / `video:`), which the parser reads only from the real frontmatter.
* Public wording is German. Explain in one or two plain sentences what was there and where to find it now, for example: "Hier war ursprünglich ein Video … eingebunden. Es ist auf YouTube nicht mehr verfügbar, die [YouTube-Seite des Videos](<wayback-url>) ist aber in der Wayback Machine archiviert."
* Link the archived watch page with a fixed capture timestamp, not a wildcard URL.
* Cite sources with named footnotes (`[^src-<source>-<yyyymmdd>-<topic>]`) and German dates, including `abgerufen am <date>`, as described in [Source citations](../../../documentation/content/source-citations.md). When only a quotation of the original survives, name the original and link the quoting page, for example `The Nation: "…", 12. Mai 2016, zitiert nach [Asia Fire News](…)`.
* Add or update `lastmod` in the fixed format `YYYY-MM-DDTHH:mm:ss+07:00` (Bangkok time, `TZ=Asia/Bangkok date +%Y-%m-%dT%H:%M:%S+07:00`).
* Never rewrite the original statement to match facts that became known later. Add a dated editorial note next to it instead, as `<dnb-notice title="Nachtrag" icon="file-pen-line" variant="correction" description="… (Ergänzt am <date>.)"></dnb-notice>`. Put the text, with any links, in the `description` attribute: links in the element body are dropped ([#1931](https://github.com/davidsneighbour/samui-samui.de/issues/1931)). Footnote references do not work inside a notice, so link the source inline.
* Add new proper nouns that cspell does not know to a `<!-- cspell:ignore … -->` comment in the post. `Wayback` is already in the project dictionary. cspell also reads the preserved comment and may split the video ID into fragments (for example `dniq` from `5v9dniq2N60`); add the flagged fragment to the ignore list.
* `check:language` also checks the original text. Fix its findings in the post, and fix obvious house-orthography errors in the paragraphs you touch (for example `weiss` → `weiß`, `Ausser` → `Außer`). Do not "correct" traditional loanword spellings such as `Photo`. For `AUSLASSUNGSPUNKTE_LEERZEICHEN`, write a no-break space (U+00A0) followed by `…`, as [German orthography and grammar](../../../documentation/content/german-orthography-and-grammar.md) describes.
* Do not change taxonomies unless the owner asks. If a `video` topic no longer fits, mention it in the report.

### Option A: replace

1. Change the ID in `cover.video` or in the `videoid` attribute. A replacement may come from the other provider: switch `cover.type` between `youtube` and `vimeo` (Vimeo IDs are numeric), or the tag between `<dnb-youtube>` and `<dnb-vimeo>`. Add a `cover.caption` with attribution when the uploader differs from the original. Quote the caption in YAML when it contains `: `.
2. Preserve the old reference in a comment.
3. Fetch the poster: `node src/scripts/content/fetch-video-thumbnails.ts <new-id>`. Look at the downloaded image to confirm it shows the right footage. A single-ID fetch leaves the new cache entry's `files` list empty, and the pre-commit hook does not fill it, because the poster already exists. The next `thumbnails:verify` run (or the weekly workflow) fills it; do not run a full verify only for this.
4. If the replacement changes what the post's own text says about the video, explain it in a dated `Nachtrag` rather than rewriting the text. Other working videos can be linked in that note.

### Options B and C: remove

1. Remove the cover block or the embed tag.
2. Preserve the old reference in a comment.
3. For C, add `<dnb-lost-content type="video"></dnb-lost-content>` followed by the German note, at the place where the video originally was (check the git history for a cover that was migrated from the body) or next to the text that refers to it.
4. For B, link the working video or article in the note.

### Option D: relic

1. Keep the existing cover or embed unchanged. On a relic, the site hides a video that `video-media.json` marks `unavailable`. Keeping the reference retains the media identifier, as [Digital relics](../../../documentation/content/digital-relics.md) requires, and lets the restoration check notice if the video comes back.
2. Add the note and links, depending on where the video was:
   * A cover is hidden without any text (`src/pages/[...slug].astro`). Add `LostContent`, the German note, and the links as for option C.
   * An in-body embed is replaced with the sentence "Das ursprünglich eingebundene Video ist nicht mehr verfügbar." (`src/scripts/rehype/video-posters.ts`). Do not add `LostContent` as well. Add only the extra context and links in a sentence after the embed.
3. Run the publisher relic review with an explicit date, reason, and extent. Start with `--dry-run`, inspect the result, then run it without `--dry-run`:

   ```bash
   npm run publisher -- relic review --path=<yyyy>/<mm>/<slug> --status=relic --reviewed=<yyyy-mm-dd> --reason=missing-media --extent=partial --note="<German note>" --dry-run
   ```

4. Do not change anniversary curation.

Keeping the reference is the documented default. In practice the owner chose removal plus a partial relic for every lost video without a replacement (four of four in the first session), so offer "C + partial relic" as the recommended combination when nothing replaces the video. If the owner asks to remove the video as well, remove it as in option C (preserved comment, `LostContent` note), then run the relic review. The cache entry in `video-media.json` keeps the old `files` list, so the history stays.

### Verify

1. `npm run check:language -- <post-file>` passes with no findings.
2. Open the local URL from the list (the dev server runs at `https://192.168.1.201:4321`). Confirm that no dead player renders, the note and links render, the footnotes section appears, and for a relic the relic notice follows the post. For a partial relic, confirm there is no `noindex`. For a complete relic, confirm there is `noindex`.
3. For option A, confirm the new video's player and poster render.

### Commit and close

* Commit the post (and the new poster for option A) as `content(fix): <imperative summary>`, explain why, and end with `closes #<issue>`. Pre-commit hooks may also stage `src/data/video-media.json`. If that file already had unrelated changes before you started, commit them separately first.
* When you update this skill (for example a new worked example), stage it with `git add -f`. `.gitignore` ignores `.agents/`, and a plain `git add` exits with an error, which stops any `&&` chain after it.
* Add a comment to the issue with the decision and the commit hash.
* Do not push or deploy unless the owner asks. Tell the owner that the issue closes on push and then needs `resolution:completed`, with the `status:*`, `prio:*`, and `meta:*` labels removed. Issues closed by an earlier push of the owner also need these labels; check them at the start of the next run.

### Report

State the option applied, the exact changes, the checks run and their results, the commit hash, and any follow-up decisions. Then offer step 1 for the next item in the list.

## Finishing a session

When the owner asks to wrap up after several items:

1. `git fetch` and check `git log HEAD..origin/main` before pushing. The weekly workflow commits its observations to `src/data/video-media.json`, so a pull may conflict with local commits that changed the same file.
2. Never resolve a `video-media.json` conflict by taking one side. Merge it entry by entry against the common ancestor: an entry that one side left unchanged takes the other side's value; otherwise the observation with the later `lastChecked` is current, `firstChecked` keeps the earliest value, `lastAvailable` the latest, text fields (title, author, thumbnail) survive from either side, and when both sides added consecutive failures on top of the ancestor, add both increments. Check a few counters by hand afterwards, then confirm that everything except this file matches the local work before the pull.
3. Push, then set `resolution:completed` on every issue the push closed and remove its `status:*`, `prio:*`, and `meta:*` labels.
4. Run `npm run thumbnails:verify` once (the owner asked for fresh observations), confirm that `npm run thumbnails:verify:list` reports 0 broken videos, and commit the updated cache as `chore(thumbnails): …`. The run also fills the empty `files` lists of replacement videos.
5. Add the session's worked examples and lessons to this skill and commit them with `git add -f`.

## Owner preferences

Learned in the first session (30 November 2026). Ask again when a case does not fit.

* No re-upload or re-hosting of third-party footage, even when the Wayback Machine has the file.
* No UK tabloid media as sources or replacement videos.
* A lost video without a replacement: remove it with a preserved comment and a `LostContent` note, and classify the post as a partial relic with reason `missing-media`, even when the text stands on its own.
* A working copy of the same footage, or the same montage on another provider: replace the video (option A), credit the uploader in the caption, and explain the change in a dated `Nachtrag`. Link further working videos in that note.
* The owner may recognise or find the video. Offer candidates with their evidence, and check the owner's candidates as carefully as your own (date, content, uploader).

## Worked examples

Add a short entry after each video handled, when it teaches something that makes later runs easier.

* [#1928](https://github.com/davidsneighbour/samui-samui.de/issues/1928): `youtube:081NOLjBD3k`, post `2017/01/kinder-und-lehrertag`. The archived watch page showed an RT upload with "NO RE-UPLOAD, NO REUSE" terms, and the Wayback Machine held the MP4. The owner dropped the re-upload idea and chose removal with a note, a Wayback link, a Bangkok Post footnote, and a link to The Aviationist article, which still embeds a working Thairath TV video. The post then became a partial relic with reason `missing-media`. Lesson: read the archived description for licence terms before discussing any re-upload.
* [#1930](https://github.com/davidsneighbour/samui-samui.de/issues/1930): `youtube:3lOhzMGfnOo`, post `2017/01/die-sache-mit-dem-krokodil`. No archive had anything, and the ID was unknown on the web. Step 1 found a possible match (the Bueng Boraphet crocodile show attack, reported by Inquisitr on 4 January 2017) but rated it unlikely, because the injury reports contradicted the post. The owner recognised the clip and confirmed it: the reports of a broken arm came out after the post. Step 2 removed the cover, added a `LostContent` note, a dated `Nachtrag` notice with the Inquisitr link, a Khaosod English footnote for a side note, and the partial relic review. Lessons: when the post and later reports disagree, the reports may simply be newer, so let the owner decide; links inside a notice need the `description` attribute.
* [#1932](https://github.com/davidsneighbour/samui-samui.de/issues/1932): `youtube:5v9dniq2N60`, post `2016/05/berg-unter-feuer`. Nothing was archived, and no other video of the night fire was found. Git history showed the video had been a supplementary body embed after "Hier noch ein Video …" before the cover migration. Step 1 recommended option C without a relic, because the text stands on its own; the owner chose C plus a partial relic. Step 2 placed the `LostContent` note at the original position and sourced the post's claims with the Bangkok Post report and The Nation report quoted by Asia Fire News. Lessons: news posts about local events are usually easy to source even when the video is gone, so spend the search effort on sources; the owner may classify a post as a relic even when the text stands alone.
* [#1933](https://github.com/davidsneighbour/samui-samui.de/issues/1933): `youtube:Ls1cfDPDGDI`, post `2015/11/meteor-ueber-bangkok`. The list item was `restricted`; the watch page showed it was private, not deleted, and the owner's login did not help. The archived watch page named the uploader, and the post's dead Nation link had a Wayback copy that linked the same upload. Contemporary articles (The Watchers, Khaosod English) embedded two other dashcam clips of the same fireball that were still public. The owner chose option A: the RAMA9 - 159 clip as the new cover with a credit caption, a `Nachtrag` linking the second clip, and the Nation link moved to its archived copy. Lessons: `restricted` items can often be replaced rather than retired; news coverage of the event is the best place to find alternative uploads; the list order changes as items are fixed, so re-read it instead of announcing the next item from an old list.
* [#1934](https://github.com/davidsneighbour/samui-samui.de/issues/1934): `youtube:OHviopSflwc`, post `2014/06/tausende-enten-auf-der-strasse`. The archived watch page showed the dead video was itself a re-upload ("This isn't my video"), so the archived MP4 had no usable rights. News coverage named the person who filmed it (Jack Saranthat). The only live candidate, a 2019 Metro UK upload, showed a different event; comparing the archived 2014 thumbnail (`i.ytimg.com/vi/<id>/hqdefault.jpg` via CDX) with the candidate's thumbnail settled that without watching either video. The owner chose C plus a partial relic and ruled out UK tabloid media as sources. Lessons: check the archived description for re-upload notes, compare thumbnails to rule out look-alike footage, and name the footage's origin in the note when it is known.
* [#1935](https://github.com/davidsneighbour/samui-samui.de/issues/1935): `youtube:_BM3zCMRPcw`, post `2020/12/in-diesem-sinne`. The post had almost no text, but its `m83` topic pointed to M83. The owner's first guess (an official M83 video) was published a year after the post, so it was ruled out by date. The archived watch page named the real video: a fan edit of "2001: A Space Odyssey" set to "Lower Your Eyelids to Die with the Sun". Step 1 offered the band's official video for the track; the owner then found a Vimeo upload of the same montage, and step 2 switched the cover to `type: vimeo` with a caption and a `Nachtrag`. Lessons: taxonomies can hint at the content of a lost video; search Vimeo as well as YouTube; check candidate dates against the post date; `vimeo` is now in the German project dictionary.

Session summary (30 November 2026): six videos handled, four retired as partial relics (#1928, #1930, #1932, #1934) and two replaced (#1933 on YouTube, #1935 on Vimeo). A final `thumbnails:verify` found all 39 referenced videos available.
