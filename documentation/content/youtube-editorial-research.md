# YouTube editorial research

The repo-local `ss-youtube-editorial-research` skill discovers videos as starting points for German articles. Its durable catalogue is [data/editorial/youtube-research/catalogue.json](../../data/editorial/youtube-research/catalogue.json). Research does not select a video, create an article, or authorise publication.

## Catalogue and continuity

The schema-version-1 JSON file stores topics, aliases, attempted queries, videos, source leads, and editorial decisions. Resolve existing topics and case-sensitive video IDs before adding records. A video can belong to several topics without being copied. Preserve notes, evidence, and explicit decisions between runs.

Without a supplied topic, choose the least recently searched active topic; an unsearched topic takes precedence. The initial run merged the equivalent historical-Samui seed topics under `koh-samui-vor-dem-tourismus`, retaining both German labels and Thai queries as aliases. The label does not establish that all recordings predate tourism.

Each invocation records its attempted searches with a shared run UUID and UTC timestamps, including searches with no relevant results. Do not invent dates or query records for earlier research. Source pages without a confirmed video identity remain separate leads. A resolved lead retains the exact IDs extracted from its links or embeds.

Read current state immediately before saving, merge by ID, validate, write a temporary file in the same directory, and rename it atomically. Stop on corrupt state or an unresolved concurrent change. Check unique IDs, canonical video URLs, topic/video/lead references, enum values, query outcomes, and publication-readiness constraints before and after saving. This is an agent-operated workflow; there is no application endpoint or automated publishing job.

## Evidence and review boundaries

`uploadedAt` is the upload timestamp reported by YouTube, normalised to UTC. `recordedAt` describes the historical material separately and must identify approximate or uploader-attributed dates. Unknown values stay null. Do not derive the spoken language from the title or description language.

The initial research checked ordinary public watch-page metadata and YouTube oEmbed responses. `availability: available` means the checked public player metadata reported `OK`; `embedding: allowed` means it reported `playableInEmbed: true`. These are time-specific metadata observations, not successful playback in every country, copyright clearance, or permission to reuse images. Do not bypass restrictions when checks fail.

`reviewLevel: metadata` covers titles, uploader descriptions, channel identity, dates, and player status. It does not mean an agent watched the video or checked a transcript. Article titles and angles are proposals. Verify historical claims, recording dates, source ownership, and factual context before publication. Old footage must be presented as historical material that may no longer describe current conditions.

Assess relevance independently of popularity, and record provenance, commercial influence, factual uncertainty, and local fit. Sensitivity based on metadata is provisional. Medium sensitivity needs additional verification; high or unknown sensitivity needs explicit editorial review. No automatic legal clearance is implied.

## Editorial decisions

All initial records remain `discovered`, with `publicationReady: false`. Only an explicit user instruction can select, reject, defer, or reconsider a video. Log each transition without deleting its history. Selection is a shortlist decision, not publishing permission. A published record needs a confirmed article URL or repository path.

## Initial research

The first run on 28 November 2026 imported seven direct video leads and five source-page leads from the local research plan, with their earlier notes explicitly marked provisional. It seeded 22 topics, ran eight English/Thai searches on historical Samui, recorded two empty searches, and added seven video identities. Eight of the resulting 14 video records received direct metadata checks. Three original source-page leads were resolved; the catalogue now contains eight source leads in total.

The two new Thai-language sources are `qTisTlwLj2c` (historical photographs attributed by the uploader to 1986) and `HE1tvUBEw6w` (an ETV waterfall-history episode with an unknown exact recording date). A search also found `IYzFYO9vbnU`, a Lamai upload labelled 1992. The plan's original Lamai sources instead embed `hXdJHPRqCNU`, uploaded by Rene Liebert in 2008. Keep those IDs distinct: any overlap in footage or rights remains unverified.

The remaining historical leads and weaker candidates stay in the catalogue for later review. Nothing was selected or published. The initial catalogue work is tracked in [#1899](https://github.com/davidsneighbour/samui-samui.de/issues/1899).
