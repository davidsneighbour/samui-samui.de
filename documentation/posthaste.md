# Posthaste

Posthaste configuration for Samui? Samui! lives in the repository-root `.posthaste.toml`. Mastodon is the main network. Every article requires drafts for Mastodon, Bluesky, Threads, Facebook, Instagram, Reddit, and Tumblr. API publishing is preferred for all seven. The installed coordinator targets Mastodon, Bluesky, Threads, Reddit, and Tumblr; Facebook and Instagram remain required drafts while their API setup is incomplete. Account creation and authentication are separate setup steps; this configuration does not create accounts or enable scheduled publishing.

## Local files

Run Posthaste from the repository root so configuration discovery and relative paths resolve to this project.

* `.posthaste.toml` contains tracked, non-secret project defaults.
* `.posthaste/.env` is the configured credential file. Git ignores it. Create it only during explicitly authorised credential setup, and never store credential values in TOML or tracked files.
* `.posthaste/posted.jsonl` is the publishing history, created by Posthaste when needed. It remains eligible for version control so published-post records can stay with the project.
* Store future draft text and media under `.posthaste/` so project publishing assets remain in this repository.

No credential file, publishing history, or social account is created by the initial configuration change. Use the consuming skills' default environment variable names unless a future account setup requires an explicit override.

## Configuration and publishing

Facebook and Instagram setup is tracked separately in [Facebook and Instagram publishing](meta-publishing.md). The installed coordinator does not yet support these networks; connected profiles alone do not enable publishing. Current access restoration is tracked in [the Meta readiness issue](https://github.com/davidsneighbour/samui-samui.de/issues/1950).

Threads OAuth was completed on 8 October 2026 for [@samuisamui_de](https://www.threads.com/@samuisamui_de). The user token and account identity were verified through the Threads `/me` API, and credentials are stored only in `.posthaste/.env` with mode `0600`. The token expires on 7 December 2026 at approximately 12:07 Bangkok time. Refresh it before expiry using the Posthaste Threads token helper with `--dotenv .posthaste/.env --write-env --refresh-existing`, after explicit approval for the credential write. The helper rounded the numeric account ID during initial authorisation; the saved `THREADS_USER_ID` was corrected to the exact string returned by `/me`. Check this ID after future authorisations until the helper is fixed. No Threads post was published during authorisation. The [Threads introduction](https://www.threads.com/@samuisamui_de/post/DeOJvminz3w) was subsequently published after explicit instruction, and its account, text, and permalink were verified through the Threads API. Its source is `.posthaste/drafts/hello-threads.txt`, and its publication is retained in `.posthaste/posted.jsonl`. The helper initially returned a URL containing the numeric post ID; the publishing record was corrected to the API-provided permalink.

Reusable bio and introduction text lives in [Social profile copy](content/social-profiles.md).

The Mastodon account is [@samuisamui@mastodon.social](https://mastodon.social/@samuisamui). Account verification through `/api/v1/accounts/verify_credentials` succeeded on 8 October 2026. This verifies the token's account identity; posting permissions are not verified by this read-only request. The introductory post text lives in `.posthaste/drafts/hello-mastodon.txt` and was [published to Mastodon](https://mastodon.social/@samuisamui/117402633120757059) on 8 October 2026 after explicit confirmation. Its publishing record is retained in `.posthaste/posted.jsonl`. The draft contains only post text and is the source of truth for later review and confirmed publishing.

Consuming skill defaults are overridden by global `~/.config/posthaste/config.toml`, then project `.posthaste.toml`, and finally explicit request values. Runtime helpers also support documented environment and command-line overrides. Other global settings may still be inherited; the project configuration overrides default networks and storage paths.

Use `/posthaste-config info` to inspect effective settings and provenance, or `/posthaste-config check` to validate configuration. Use `/prepare-link` with a site URL to prepare a post. Publishing, credential writes, automated login, and final publish controls require explicit user confirmation under the Posthaste skill rules.

For the Crosspost Mastodon transport, set `MASTODON_HOST=mastodon.social` without a scheme or account path. Crosspost adds the HTTPS scheme itself. A value such as `https://mastodon.social` fails hostname resolution. The first published introduction used a process environment override for this host value; the credential file was not modified.

The Bluesky account is [samui-samui.de](https://bsky.app/profile/samui-samui.de), with DID `did:plc:uu3mgnbmws3ohip4x54ljaft`. Authentication verified this identity on 8 October 2026. Crosspost uses `BLUESKY_HOST=bsky.social`, `BLUESKY_IDENTIFIER=samui-samui.de`, and an app password in `BLUESKY_PASSWORD`; credential values belong only in the ignored dotenv file. The [Bluesky introduction](https://bsky.app/profile/samui-samui.de/post/3mxdce74gtm2b) was published after explicit approval and verified through the public API. Its source text is `.posthaste/drafts/hello-bluesky.txt`, and its publication is recorded in `.posthaste/posted.jsonl`. It differs from the Mastodon introduction only in the platform greeting.

Reddit credentials verified the account `u/davidsneighbour` on 8 October 2026, with `identity` and `submit` scopes. The configured destination is [r/samuisamui](https://www.reddit.com/r/samuisamui/). This verifies authentication and posting scope; it does not establish Reddit approval coverage or successful submission to the subreddit. The introduction draft is `.posthaste/drafts/hello-reddit.txt`, with the proposed title `Hallo Reddit – Grüße von Koh Samui!`. Use `--to reddit --reddit-post-type self` to submit the introduction as a text post containing the website link rather than the helper's default link post with a separate comment. The dry run succeeded, and the introduction was [published to r/samuisamui](https://www.reddit.com/r/samuisamui/comments/1x0eibb/) on 8 October 2026 after explicit confirmation. The submission API returned success, and `.posthaste/posted.jsonl` retains the publishing record. A separate unauthenticated fetch returned HTTP 403, so public visibility was not independently verified.

## Preparing article batches

The [4 December 2026 review](../.posthaste/drafts/2026-12-04/review.md) contains exact German text for the latest four live articles across the seven required networks. Earlier LinkedIn and Nostr files are retained as inactive material. Its companion `queue.json` records original publication timestamps, oldest-first priority, canonical URLs, network files, counts, and editorial notes. Select the latest four published articles first, then sort that set by original publication time ascending. Complete each article across the approved networks before advancing. No schedule is created by preparing a batch.

Use `.posthaste/drafts/<preparation-date>/<slug>.txt` as the base Mastodon draft, with sibling `<slug>.<network>.txt` files for adapted text. This follows the existing introduction drafts and the coordinator’s actual file inference. Keep `<slug>.meta.json` beside the base file so Reddit can use the fetched article title. Files contain post text only; review tables and queue metadata stay separate. Read the files again after any edit and before confirmation. Facebook and Instagram caption files remain required while their API setup is incomplete.

Select social post media in this order: use a downloadable, decodable `og:image` from the article metadata; otherwise use the article header image; use a page screenshot only when neither image is available and usable. Download the selected article image unchanged into the batch directory as `<slug>.image.<extension>`, and record its source URL, local file, dimensions, credit, and alt-text file in `queue.json`. The review must preview that selected file. Retain existing page screenshots only as fallback assets; do not attach them when an article image is selected. Use the selected image file with the coordinator’s `--image` argument on image-capable networks and its matching alt text with `--image-alt`. Do not add an unsupported image-selection key to TOML.

Use the existing duplicate log for every batch; do not log a draft as published. The 4 December check found no records for the four selected URLs. That check covers this project’s log, not manual activity or another log.

The active root `.posthaste.toml` selects Mastodon, Bluesky, Threads, Reddit, and Tumblr as API targets. LinkedIn and Nostr are disabled. The earlier TOML proposal has been replaced by this active setup. `.posthaste/networks.json` owns the full seven-network editorial list, with Mastodon as primary. `.posthaste/AGENTS.md` makes that list mandatory for future preparation. The TOML contains only settings consumed by the installed helpers. Do not add unsupported Facebook or Instagram targets to the coordinator.

Run `node src/scripts/social/check-batch.ts <batch-directory>` before a batch review. It fails for missing required drafts, inactive network entries, missing canonical URLs, stale counts, exceeded draft budgets, incorrect article order, missing images, and empty or missing alt text. It reads no credentials and makes no API calls. The `social-batch` test also checks every tracked batch against this policy during the normal test suite, so a future batch with a missing network draft fails validation. API readiness and draft completeness are separate: an unavailable account must not cause its draft to disappear.

On 4 December, the coordinator reported a host-format error for the stored Mastodon host. A process-only `MASTODON_HOST=mastodon.social` override allowed the non-publishing preflight for Mastodon, Bluesky, Reddit, and Threads to pass. The non-secret stored host was subsequently corrected to the bare hostname during the authorised setup work; no token values were changed. The saved Threads expiry parses as 7 December 2026 at 12:07:52 Bangkok time, so refresh it before expiry with the existing token helper and explicit credential-write approval. No token values were changed during draft preparation or the network setup. The other supported networks may inherit personal credentials from global dotenv or the process environment; credential presence alone does not establish the intended project account.

Track the batch, the configuration decision, and remaining credential work in [the batch issue](https://github.com/davidsneighbour/samui-samui.de/issues/1947). The earlier [integration issue](https://github.com/davidsneighbour/samui-samui.de/issues/1768) is closed; current Facebook and Instagram access and adapter work is tracked in [the Meta readiness issue](https://github.com/davidsneighbour/samui-samui.de/issues/1950).

## Tumblr credentials

Put project keys in `.posthaste/.env` at the repository root, alongside the existing social credentials. Use the names in [.posthaste/.env.example](../.posthaste/.env.example); add the entries individually and retain the other values. The private file is Git-ignored and must stay mode `0600`. The `SAMUI_` names are mapped through `[networks.tumblr.env]` in `.posthaste.toml`, including the token helper’s application and renewal keys. This prevents the project from inheriting unrelated `TUMBLR_*` credentials from global dotenv. The standard loader precedence remains intact.

Register or inspect the application at [Tumblr applications](https://www.tumblr.com/oauth/apps). Add these two app values first:

```dotenv
SAMUI_TUMBLR_CONSUMER_KEY=
SAMUI_TUMBLR_CONSUMER_SECRET=
```

The publisher needs an OAuth2 access token and the intended blog name, hostname, or UUID supported by its helper:

```dotenv
SAMUI_TUMBLR_ACCESS_TOKEN=
SAMUI_TUMBLR_BLOG_IDENTIFIER=
```

The renewal helper can write these additional returned values:

```dotenv
SAMUI_TUMBLR_REFRESH_TOKEN=
SAMUI_TUMBLR_ACCESS_TOKEN_EXPIRES_AT=
```

Use OAuth2 credentials, not an OAuth1 token/secret pair. The helper requests `basic write offline_access`. [Tumblr’s API documentation](https://github.com/tumblr/docs/blob/master/api.md#oauth2-authorization) describes OAuth2 authorisation. The installed helper supports the project environment-name mappings for reads and writes. Run it from the repository root with `--dotenv .posthaste/.env`, and explicitly select the intended blog if the account has several; do not let the helper’s primary-blog fallback choose another identity.

For the installed Codex skill, the authorisation command is shown below. It starts authorisation and writes credentials, so run it only as an explicitly approved setup step. Use the exact HTTPS callback URL registered for the Tumblr app; the installed helper documents a hosted callback flow. Tumblr authorisation was subsequently completed on 4 December 2026 after explicit owner approval. The helper saved the mapped access token, refresh token, expiry, and blog identifier to `.posthaste/.env`, retaining mode `0600`. The coordinator’s non-publishing Tumblr check verified access to `samuisamui-de`, and all four prepared Tumblr image-and-text payloads passed dry runs. No post was published. The saved access-token expiry is 4 December 2026 at 15:55:55 Bangkok time; refresh it before later publishing if it has expired.

```bash
node ~/.codex/skills/tumblr-refresh-token/scripts/create-tumblr-refresh-token.ts \
  --dotenv .posthaste/.env --write-env --no-open \
  --redirect-uri "<registered HTTPS callback URL>" \
  --blog-identifier "<intended Samui blog>"
```

After adding credentials, verify the target blog without publishing:

```bash
node ~/.codex/skills/prepare-link/resources/post-crosspost.ts --check --to tumblr
```

## Current readiness

These are verified non-publishing results from 4 December 2026. All four articles pass the seven-network batch check, and each has the selected article image and matching alt text. No posts were published.

| Network | Drafts | API readiness |
| --- | --- | --- |
| Mastodon (main) | 4 | Online preflight passed after correcting the stored non-secret hostname. |
| Bluesky | 4 | Online preflight passed; API publishing is enabled. |
| Threads | 4 | Online preflight passed; saved token expiry is 7 December at 12:07 Bangkok time. |
| Facebook | 4 | Saved user token rejected as expired; coordinator adapter absent. |
| Instagram | 4 | Linked account and permissions cannot be checked with the expired Meta token; coordinator adapter absent. |
| Reddit | 4 | Online preflight passed, using the configured refresh-token route. |
| Tumblr | 4 | Authorisation completed; online blog-access check and all four payload dry runs passed for `samuisamui-de`. |

The coordinator’s default five-network set now has credentials for Mastodon, Bluesky, Threads, Reddit, and Tumblr. Facebook and Instagram remain blocked by their separate API setup. Recheck API access and token expiry before any explicitly approved publication. Do not silently narrow the default set or advance to a newer article without addressing the remaining deliveries. A successful preflight checks API access; it is not a test publication or a guarantee of publish permissions.

For an expired Tumblr access token with a saved refresh token, the installed helper supports the following renewal command. It writes credentials and needs explicit approval for that operation:

```bash
node ~/.codex/skills/tumblr-refresh-token/scripts/create-tumblr-refresh-token.ts \
  --dotenv .posthaste/.env --write-env --refresh-existing \
  --blog-identifier samuisamui-de
```
