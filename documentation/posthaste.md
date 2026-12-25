# Posthaste

Posthaste is the local social publishing workflow for this site. Its working data belongs in the repository-root `.posthaste/` directory, which Git ignores. Credentials, network policy, draft text, article metadata, media, reviews, account checks, token expiry information, and publication history remain local. Keep their current details in that workspace rather than copying them into tracked documentation or linking to local records from it.

The root `.posthaste.toml` remains tracked because it contains portable, non-secret defaults. It points the installed helpers to their local data in `.posthaste/`. Run the helpers from the repository root so those paths resolve correctly. A fresh checkout does not include the local workspace; initialise or restore it separately before preparing or publishing posts. Do not treat Git as a backup for its contents.

## Networks and drafts

Mastodon is the main network. Every selected article requires German drafts for Mastodon, Bluesky, Threads, Facebook, Instagram, Reddit, and Tumblr. All seven networks have API transports in the installed coordinator. Each still needs the correct account authorisation and supported media. Keep a draft for each network even when its credentials or publishing adapter are unavailable, and record the blocker locally. LinkedIn and Nostr are outside the active network list.

Select the latest published articles first, then work through that selection by original publication time, oldest first. Complete the approved network deliveries for one article before advancing. Preparing drafts does not publish or schedule them.

Keep each draft's exact text, canonical article URL, character count, network variant, and editorial notes in `.posthaste/`. Draft files are the source of truth for review. Reread them after any edit and before publication approval.

## Media and validation

Use the generated images of the site: the article `og:image`, and for Instagram its `_insta` version (see [Social images](features/social-images.md)). If they do not exist, use the article header image. Use a page screenshot only when neither article image is available and usable. Keep the chosen local asset, provenance, credits, and matching alt text in `.posthaste/`, and preview the selected image during review.

The reusable batch validator at `src/scripts/social/check-batch.ts` reads the local policy and a supplied batch directory in `.posthaste/`. It checks required network coverage, canonical URLs, character counts, draft budgets, publication order, images, and alt text. Run it before presenting a local batch. It does not read credentials, make API calls, or publish anything.

Repository tests use independent temporary fixtures. They must run without `.posthaste/` and must not depend on an owner's credentials, network policy file, drafts, or posting history. Local batch checks remain a separate preparation step.

## Credentials and account access

Use the installed Posthaste configuration and token helpers for credential discovery, authorisation, and renewal. Their configuration resolves consuming-skill defaults, global configuration, project configuration, and explicit request values. Preserve their established dotenv precedence and project environment-name mappings. Keep credential values out of TOML, tracked files, terminal output, and chat.

The project uses only its own credentials: `[credentials].use_global = false` in `.posthaste.toml` means that Posthaste never reads the global `~/.env`, so a post cannot go to a personal account by mistake. Login and posting links open in the Chrome profile "5. Samui? Samui!". `[browser].default` holds the folder name of this profile (`Samui-Samui`), not its label. The command that starts Chrome is a workstation setting and belongs only in the global `~/.config/posthaste/config.toml`.

Keep the local credential file in `.posthaste/` private with mode `0600`. Preserve unrelated entries when adding or renewing a network's credentials. Store local key templates, account identifiers, callback configuration, renewal instructions, and expiry details in `.posthaste/`. Verify the intended account or blog with non-publishing API checks after authorisation and before publishing. Credential writes require explicit approval.

Facebook and Instagram integration requirements are described in [Facebook and Instagram publishing](meta-publishing.md). Public profile copy is documented separately in [Social profile copy](content/social-profiles.md). Their current local authorisation and readiness details belong in `.posthaste/`.

## Publishing and local history

Review the exact text, target account, image, and alt text before explicit publication approval. A successful credential check or dry run does not prove that a later publication will succeed. Do not publish, schedule, or record a draft as published during preparation or readiness checks.

Reddit can optionally approve only the post just submitted by its publisher. Keep this opt-in setting and its authorisation state in `.posthaste/`. The publisher verifies the authenticated author and moderator posting permission before submission, then verifies the returned post ID, author, and subreddit before approval. It does not process the moderation queue. Authorisation needs `identity submit read modposts` scopes. If approval or the follow-up comment fails after submission, retain the successful submission result and inspect it without reposting.

Check the publication history in `.posthaste/` before each approved delivery. Already published networks must not be silently reposted. After confirmed publication, retain the per-network result and permalink locally. Preserve this history when maintaining the workspace, because losing it can remove duplicate-post protection.

When removing `.posthaste/` from version control, use an index-only operation and keep all local files. Git must track no files below this directory. Do not force-add its contents or make the repository's build and tests depend on them.
