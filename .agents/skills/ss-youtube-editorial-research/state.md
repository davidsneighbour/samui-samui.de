# Persistent state contract

Use `data/editorial/youtube-research/catalogue.json` (create if missing). One JSON file keeps cross-record updates together. UTF-8, two-space indentation, trailing newline, UTC ISO 8601 timestamps. Commit to Git; do not store credentials or personal information. This is an agent-operated workflow, not a standalone executable.

Initial structure:

```json
{"schemaVersion":1,"topics":[],"queries":[],"videos":[],"leads":[],"decisions":[]}
```

## Records

- `topics`: `id` (unique stable slug), `label`, `aliases` (strings), `status` (`active`/`paused`/`archived`), `createdAt`, `lastSearchedAt` (nullable). Derive search counts from queries.
- `queries`: `id` (UUID), `topicId`, `runId` (UUID shared by invocation), `query`, `language`, `source`, `searchedAt`, `outcome` (`results`/`empty`/`error`), `videoIds` (unique IDs), `leadIds`, `error` (nullable). Append, never overwrite historical queries. Record only actually attempted searches.
- `videos`: `id` (case-sensitive 11-character YouTube ID), `url` (canonical), `topicIds` (unique), `title`, `channel`, `channelId`, `language`, `uploadedAt`, `recordedAt` (may be approximate with explicit note), `firstSeenAt`, `lastCheckedAt`, `availability` (`unknown`/`available`/`unavailable`/`restricted`), `embedding` (`unknown`/`allowed`/`disabled`), `reviewLevel` (`metadata`/`transcript`/`excerpts`/`full`/`unknown`), `relevance` (0–5 or null), `provenanceNotes`, `summary`, `articleTitleDe`, `articleAngleDe`, `sensitivity` (`low`/`medium`/`high`/`unknown`), `sensitivityNotes`, `evidence` (array of objects with `url`, `checkedAt`, `claim`, `notes`), `status` (`discovered`/`selected`/`rejected`/`deferred`/`published`), `publicationReady` (boolean, default false), `articleRef` (nullable), `editorialNotes`. Unknown textual/date fields are null. Store topic-specific angles in optional `topicAssessments` objects keyed by topic ID if relevant.
- `leads`: `id` (UUID), `url`, `topicIds`, `description`, `firstSeenAt`, `status` (`unresolved`/`resolved`/`dismissed`), `resolvedVideoIds`. Deduplicate by normalised source URL; retain resolved leads.
- `decisions`: `id` (UUID), `videoId`, `at`, `from`, `to`, `reason`, `actor` (`user` or `agent`); only explicit user instructions authorise editorial status changes beyond initial discovery. Record the instruction in reason without sensitive personal details.

## Invariants and writes

Validate JSON before and after changes. IDs must be unique within each collection; all topic, video and lead references must resolve. Video IDs must match `^[A-Za-z0-9_-]{11}$` and URL must match canonical ID. Query error/empty states must not claim returned videos. Unavailable/restricted or unknown embedding must not be publication-ready. High or unknown sensitivity defaults to not ready; any exceptional clearance must be explicitly documented by the editor and supported by review. A published record needs an article reference. Availability is independent of editorial status. Do not overwrite existing human notes or downgrade review evidence without recording why.

Read current state immediately before writing; merge changes by ID, preserve concurrent edits, and stop on conflicts that cannot be reconciled. Write to a temporary file in the same directory and atomically rename after validation. Never reset malformed state. Check Git diff after saving. If filesystem unavailable, clearly report unsaved changes. No background work is implied.

## Initial migration

The plan contains historical leads, not fresh verified results. Import direct video IDs with status discovered, unknown availability/embedding/sensitivity and review level unknown; store plan source and mark metadata provisional. Other links become unresolved leads. Seed topic catalogue from the plan. Do not fabricate query records or dates of previous searches: use import timestamp for firstSeenAt and null for lastSearchedAt. Keep prior candidate notes as provisional evidence rather than factual confirmation.
