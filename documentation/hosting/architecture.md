# Hosting architecture

This document explains where each request to samui-samui.de runs, what gets cached, and why the hosting is built this way. Commands and configuration are in [Deployment](deployment.md), the cache policy in [Caching and invalidation](caching.md), and the DNS cutover from Netlify in [Migration from Netlify](migration.md).

```text
                               +------------------------+
                               | Cloudflare             |
visitor ---------------------->| DNS + CDN/cache        |
                               |                        |
                               | /api/* -> Worker       |
                               | everything else ->     |
                               | cached DreamHost site  |
                               +-----------+------------+
                                           |
                                           | cache miss
                                           v
                               +------------------------+
                               | DreamHost              |
                               | static Astro dist/     |
                               +------------------------+
```

## Where does a request execute?

| Request | Runs on | Cached? | Configured in |
| --- | --- | --- | --- |
| Any page (`/`, `/2005/01/connectivity/`, `/archiv/themen/politik/`, …) | Cloudflare edge; DreamHost Apache on a cache miss | Yes, at the edge (HTML edge TTL, see [caching](caching.md)) | `public/.htaccess` (headers), Cache Rule `samui_static_site_cache` |
| Fingerprinted build output (`/assets/<name>.<hash>.css` etc.) | Cloudflare edge; DreamHost on a miss | Yes, one year, `immutable` | `public/.htaccess` |
| Other static files (images, fonts, feeds, Pagefind index) | Cloudflare edge; DreamHost on a miss | Yes, 30 days at the edge, 1 day in browsers | `public/.htaccess` |
| Legacy redirects (`/tags/*`, `/leute/*`, `/taglines/`, …) and trailing-slash redirects | DreamHost Apache (`mod_rewrite`, `mod_dir`), then cached at the edge | Yes, 1 day at the edge | `public/.htaccess` |
| `/api/weather`, `/api/contact`, `/api/version` | Cloudflare Worker `samui-samui-api` | Not by the zone cache; the Worker caches weather data itself | `wrangler.jsonc`, `src/workers/api/` |
| `www.samui-samui.de/*` | Cloudflare redirect rule → `https://samui-samui.de/*` | — | `src/scripts/deploy/cache-rules.ts` |

DreamHost never executes code for visitors. It serves files from the `dist/` directory that `astro build` produced locally or in CI. The Worker never serves pages. Static and dynamic paths are separate, and each has a single owner.

## The three layers

**Origin (DreamHost).** The single source of the static site. It holds complete releases of `dist/` and serves them with Apache. The origin decides *what a response is* (status, body, redirects, security headers) and *how long it may be cached* (`Cache-Control` for browsers, `Cloudflare-CDN-Cache-Control` for the edge, `Cache-Tag` for purging), because those headers live in `public/.htaccess`, versioned with the site.

**CDN cache (Cloudflare).** Stores origin responses in Cloudflare data centres near visitors. A cache hit never reaches DreamHost. The Cache Rules only decide *that* the static site (including HTML) is eligible for caching; the TTLs come from the origin headers.

**Worker (Cloudflare Workers).** A small program that answers `/api/*` itself. It runs in front of the cache for its route, so the zone cache never stores API responses. It handles the contact form (Turnstile + Resend) and the weather proxy (Open-Meteo, cached per data centre with the Workers Cache API).

### How `.htaccess` works behind the proxy

`public/.htaccess` is copied into the build output and deployed as `.htaccess` in the DreamHost site root. Apache reads and applies that file when a request reaches the origin. Cloudflare does not read the file or execute its Apache directives; it receives the resulting HTTP response, including its status, body, and headers.

On a cache miss, Cloudflare requests the resource from DreamHost, where Apache applies `.htaccess`. Cloudflare forwards the response and stores it when the cache policy permits. On a fresh cache hit, Cloudflare returns the stored response without contacting DreamHost, so Apache does not apply the rules again for that request.

| Origin setting | Effect through Cloudflare |
| --- | --- |
| Apache redirect rules | Apache produces a redirect status and `Location` header. Cloudflare forwards the redirect and may cache it. |
| Security headers, including Content-Security-Policy | Apache adds response headers that Cloudflare passes to the browser, including when serving a cached response. |
| `Cache-Control` | Sets the browser cache policy and can also guide Cloudflare caching. |
| `Cloudflare-CDN-Cache-Control` | Sets Cloudflare's cache policy independently of the browser policy. Cloudflare consumes this header and does not forward it to the browser. |

The Cloudflare-specific header is therefore an instruction for Cloudflare, but Apache first emits it as part of an HTTP response. See Cloudflare's [CDN-Cache-Control documentation](https://developers.cloudflare.com/cache/concepts/cdn-cache-control/). The site's Cache Rules make static responses, including HTML, eligible for caching and respect the origin's cache lifetimes; their definitions live in `src/scripts/deploy/cache-rules.ts`.

Changing `.htaccess` does not update responses already stored at the edge. The deployment tooling therefore purges the `html` and `static` cache tags when the file changes; see [Cache invalidation](caching.md#cache-invalidation). Fingerprinted assets have a separate cache policy and are not included in that purge. Responses generated directly by Cloudflare, such as the `www` redirect and the `/api/*` Worker responses, use their own configuration rather than Apache's `.htaccess`.

<!-- markdownlint-disable-next-line dnb-title-case-style -->
## Why Netlify was replaced

Netlify worked well technically: static pages were served close to visitors from its CDN. The problem was its credit-based pricing and this site's deployment volume. samui-samui.de has two decades of archive (about 2,800 HTML pages, 7,600 files, 590 MB of build output), and site-wide development regularly changes shared components (header, footer, layouts, metadata). Each such change rebuilds essentially every page, and each production deploy cost credits.

<!-- markdownlint-disable-next-line dnb-title-case-style -->
## Why DreamHost is the static origin

DreamHost is already paid for and is conventional filesystem hosting: no file-count ceiling, no per-deploy cost, and rsync over SSH works. Cloudflare Workers Static Assets was considered and rejected for this site because the archive keeps growing and it would depend on the Workers Static Assets file-count limit. Smaller sites can use it; this one should not.

The cost is origin latency: one shared-hosting server (the server name `iad1-shared-e1-08.dreamhost.com` suggests the Ashburn, Virginia data centre) answers more slowly than Netlify's edge, especially for visitors in Europe and Asia. Cloudflare HTML caching hides that latency.

<!-- markdownlint-disable-next-line dnb-title-case-style -->
## Why Cloudflare caches HTML

Without a Cache Rule, Cloudflare caches only static file extensions (images, CSS, JS) and passes every HTML request through to DreamHost. Putting Cloudflare DNS in front of DreamHost alone would therefore make every page view pay DreamHost latency. Because the whole site is pre-rendered, HTML is as safe to cache as any asset. Edge-caching HTML is therefore a requirement of this architecture:

```text
browser
  -> Cloudflare edge
       -> cache HIT: return immediately
       -> cache MISS: fetch from DreamHost
                         -> cache response
                         -> return response
```

A cold cache shows DreamHost latency once per page per Cloudflare data centre. A warm cache behaves like conventional CDN hosting.

<!-- markdownlint-disable-next-line dnb-title-case-style -->
## Why `/api/*` is a Worker

The two dynamic features (contact form, weather) need secrets and server-side logic, which a static origin cannot provide. A Worker route (`samui-samui.de/api/*`) handles exactly these paths while every other path keeps going to the cache and DreamHost. The Worker is deliberately *not* the origin for the whole site: putting every page request through a Worker would add cost and a failure point without benefit.

<!-- markdownlint-disable-next-line dnb-title-case-style -->
## What gets deployed when you change X

| You change… | Built | Uploaded to DreamHost | Worker | Cache invalidation |
| --- | --- | --- | --- | --- |
| One post | Yes | Only changed files (rsync checksums) | Skipped (hash unchanged) | Selective: the changed pages (post, home, pagination, archive, taxonomies, feeds, sitemap) by URL |
| Header/footer/layout/typography/metadata | Yes | Nearly every HTML file | Skipped | Broad: one purge of the `html` cache tag; `/assets/` stays cached |
| `public/.htaccess` (headers, redirects, TTLs) | Yes | `.htaccess` | Skipped | Broad: `html` and `static` tags |
| `src/workers/api/**` or `wrangler.jsonc` | Use `npm run deploy:worker` | Nothing | Deployed | None needed (the zone cache never stores API responses) |

## Development phase and steady state

**Current phase (heavy site-wide development).** Many deploys change shared templates, so most deploys purge the `html` tag and many pages are cold afterwards. The first visitor to a rarely read archive page then waits for DreamHost once. This is accepted: the current priority is simple, predictable deploys, not keeping every page warm. The HTML edge TTL is one day.

**Steady state (mostly content deploys).** Deploys change one post and its listing pages; the automatic purge planner purges only those URLs, and everything else stays warm. Raise the HTML edge TTL in `public/.htaccess` to seven days and optionally warm the changed pages. Moving to the steady state is a configuration change (`.htaccess` TTL, `DEPLOY_PURGE_MODE`, `CACHE_PURGE_HTML_URL_LIMIT`), not another migration.

## Known constraints

* **Cloudflare plan limits.** Purge requests: up to 100 URLs or tags per request; tag/prefix/everything purges are limited to 5 requests per minute on the Free plan, URL purges to 800 URLs per second. The deploy tooling batches accordingly.
* **Per-data-centre caches.** Cloudflare caches are per data centre, and so is the Worker's Cache API. One warming crawl warms only the data centre nearest to the machine that runs it.
* **DreamHost shared hosting.** No Node at runtime (not needed), Apache 2.4 with `.htaccess`, SSH key authentication for the site user. The web directory must be a symlink for atomic releases (verified on a Debian Apache 2.4 + `SymLinksIfOwnerMatch` simulation; confirm on DreamHost during the first deployment).
* **Deterministic builds.** Selective purging needs unchanged pages to build to identical bytes. Components must not emit random or time-based values into HTML (see [caching](caching.md#deterministic-builds)).
* **Direct access to the origin (accepted risk).** DreamHost does not restrict who may connect. A request to the bare IP (`https://173.236.199.86/`) without a matching host name gets DreamHost's shared "Site not found" page. A request that sends `Host: samui-samui.de` to that IP (for example `curl --resolve samui-samui.de:443:173.236.199.86 …`) gets the real site straight from DreamHost, bypassing the Cloudflare cache, WAF, and rate limits (checked 2026-10-09). This is accepted because the origin serves only public static files, holds no secrets, and never sees `/api/*`. The remaining risk is extra load on DreamHost from someone who knows the IP. If that ever becomes a problem, there are two options: Cloudflare Authenticated Origin Pulls (DreamHost would have to require the Cloudflare client certificate, which needs Apache configuration that shared hosting may not allow), or an `.htaccess` allow-list of Cloudflare's IP ranges (needs updating when Cloudflare changes its ranges, and blocks the `curl --resolve` origin checks in the runbook).
* **Worker scope.** Worker logs are in the Cloudflare dashboard (Workers → `samui-samui-api` → Logs) or `npx wrangler tail`. Workers Logs keeps only the Worker's own `console.*` messages, which never contain visitor data. Invocation logs (one entry per request with its headers) are off (`observability.logs.invocation_logs: false` in `wrangler.jsonc`) because the privacy policy promises that no per-request visitor data is stored. `wrangler tail` still shows live requests while it runs; nothing from it is stored. Do not turn invocation logs back on or log request headers, IP addresses, or user agents without updating the privacy policy first.
* **No Cloudflare Web Analytics.** The site uses Matomo only, and the privacy policy names no Cloudflare analytics. Cloudflare Web Analytics (RUM) for a proxied zone injects a beacon script from `static.cloudflareinsights.com` into HTML at the edge. That script is not in the repository, sends visitor data to Cloudflare, and is blocked by the site's `script-src`. The account has no Web Analytics site for `samui-samui.de` (the one created on 2026-08-21 was deleted on 2026-11-30). Do not create one. If one appears, delete or disable it in the Cloudflare dashboard; the API equivalents are `DELETE` or `PUT` (with `enabled: false`) on `/accounts/{account_id}/rum/site_info/{site_id}`, which need the Account Settings Write permission. Do not allow the host in the CSP instead. The smoke tests fail while the beacon is injected ([#1923](https://github.com/davidsneighbour/samui-samui.de/issues/1923)).
