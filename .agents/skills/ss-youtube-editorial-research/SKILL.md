---
name: ss-youtube-editorial-research
description: Discover and assess YouTube videos for samui-samui.de by user-supplied topic, maintain a durable topic/query/video catalogue, and propose German editorial angles with political sensitivity and source verification. Use for historical footage, documentaries, explainers, culture, island life, and video selection or follow-up research.
---

# YouTube editorial research

Read `scratch/youtube-editorial-research/plan.md` for editorial direction and `state.md` beside this skill for persistence rules. Resolve paths relative to the repository root, not the working directory. Never claim to have written state unless the write succeeded.

## Invocation

Interpret natural-language requests, e.g. `Find videos about Samui's airport`, `Search again for historical Chaweng footage`, `Select VIDEO_ID`, `Show unreviewed coconut videos`. Accept multiple topics. Default target is 3 newly discovered relevant videos per topic (maximum 6 unless requested); return fewer if quality or availability is insufficient. If no topic is provided, pick the least recently searched active topic; initialise from the plan if needed. Do not require confirmation for research, but never interpret a search request as selection approval.

## Research procedure

1. Read persistent state and validate it. Resolve topics by existing ID, aliases and semantic equivalence; create a stable slug only for a genuinely distinct topic. Preserve the original user wording as an alias. Check existing video and query records before searching.
2. Generate targeted Thai and English searches, plus German where useful. Search original sources, archival channels and local documentary producers first; use topic variants, alternative spellings, date ranges and source-specific queries on repeat runs. Do not exclude an old upload because of its age. Use live web search or official YouTube API if available; do not invent results. Do not scrape restricted content or bypass regional controls.
3. Record each attempted query with timestamp, topic, source, outcome and returned video IDs, including empty and failed searches. Save source leads with no resolved video ID separately. Search normally at least two language variants per topic when tools permit. Bound effort to 8 queries per topic per invocation unless the user requests deeper research.
4. Extract canonical case-sensitive YouTube IDs from verified watch, short, embed or youtu.be URLs; normalise to `https://www.youtube.com/watch?v=ID`. Do not mistake a playlist ID or guessed ID for a video. Merge by ID across topics and runs. Keep existing selection status, notes and evidence.
5. Verify video identity, title, channel, upload date, recording date (separately), language, public availability and embedding when possible. Use original uploader, official archive or reliable independent corroboration. Record evidence URLs and review level: metadata, transcript, excerpts or full playback. Never claim to have watched material you did not watch. Unknown values remain null or unknown. Search snippets alone are provisional. Verify factual claims with independent sources before recommending them for publication.
6. Score editorial relevance 0–5: 0 irrelevant; 1 weak; 2 peripheral; 3 useful; 4 strong; 5 exceptional. Assess provenance, commercial bias, factual uncertainty and local relevance separately. Assign political sensitivity low, medium, high or unknown following the plan. High/unknown requires explicit review; medium requires additional verification. Do not repeat sensitive allegations unnecessarily. Do not automatically clear legal risk.
7. Write candidate records and query history, then validate referential integrity and unique IDs. Preserve manual decisions. Do not silently discard a candidate because it is not shortlisted. Report any write or validation failure; do not overwrite corrupt data.
8. Return new candidates ranked by editorial fit, not popularity. For each include canonical link, source/channel, language, date(s), concise evidence-based summary, German article title and angle, sensitivity and reasoning, review level and embedding status. Distinguish new, previously known, unresolved and blocked items. Summarise executed searches and state changes. Keep conversation in English and website copy in German.

## Editorial decisions

For explicit selection/rejection/defer requests, resolve the exact video ID, log the decision and update its status. If ambiguous, ask which candidate. Selection is an editorial shortlist, not permission to publish. Never infer selection from a positive relevance score. Publication readiness requires full editorial review, verified provenance and factual claims, confirmed embedding, and resolved sensitivity concerns; high-risk cases require explicit documented review and appropriate local legal advice where necessary. Record publication only when explicitly confirmed with an article URL or repository path. Allow explicit reconsideration of rejected or deferred entries; preserve the decision history. No automatic posting, downloading videos or copying transcripts.

## Failure handling

If web access is unavailable, provide existing catalogue matches and query suggestions, clearly labelled, without inventing new discoveries. If state cannot be written, return proposed changes explicitly as unsaved. If the search yields no good new candidates, report that outcome and record it. If a video disappears, mark availability unavailable, preserving prior editorial status and history.
