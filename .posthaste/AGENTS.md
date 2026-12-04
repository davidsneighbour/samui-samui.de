# Social publishing workflow

* `.posthaste/networks.json` is the required draft network list. Prepare a non-empty German post for every listed network for every selected article, even when credentials or a publishing adapter are missing. Mastodon is the main network.
* Use the latest published articles, then work through the selected articles by original publication time, oldest first. Finish the approved network deliveries for one article before advancing.
* Bluesky uses the supported API publisher, alongside Mastodon, Threads, Reddit, and Tumblr. Do not treat it as a manual-only network.
* Facebook and Instagram remain required drafts while API setup is incomplete. Surface their blockers; do not silently drop them or claim publication readiness from draft presence.
* LinkedIn and Nostr are outside the active network list. Retain earlier files as inactive material, and do not publish them.
* Run `node src/scripts/social/check-batch.ts <batch-directory>` from the repository root before presenting a batch. Missing text, stale counts, missing canonical URLs, missing image files, and missing alt text must fail the check.
* Select media in order: usable `og:image`, article header image, then screenshot fallback. Record the chosen local file and its provenance in the queue, and preview that file in the review.
* `.posthaste.toml` contains only configuration consumed by installed Posthaste helpers. Its default networks are API targets, not the full editorial coverage list. Missing credentials must block that target rather than silently removing its draft.
* Project credentials belong in the ignored `.posthaste/.env`. Use `.posthaste/.env.example` for Tumblr key names. Do not replace the whole private file with the template, expose values, or change tokens without explicit approval.
* Never publish or schedule from preparation or readiness checks. Publication needs approval of the exact text, target account, image, and alt text. Record confirmed per-network results in `.posthaste/posted.jsonl`.
