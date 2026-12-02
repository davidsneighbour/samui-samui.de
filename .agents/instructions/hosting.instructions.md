---
applyTo: "public/.htaccess,wrangler.jsonc,src/workers/**,src/scripts/deploy/**,.env.example,documentation/hosting/**"
description: Static origin, Cloudflare cache, Worker API, headers, redirects, and deploy rules
---

# Hosting and deployment

Read [hosting architecture](../../documentation/hosting/architecture.md) before changing anything about hosting, caching, headers, redirects, or the API.

DreamHost serves the static `dist/` (no code runs there), Cloudflare caches HTML and assets in front of it, and the Worker `samui-samui-api` (`wrangler.jsonc`, `src/workers/api/`) answers `/api/*` (contact form through Turnstile and Resend, weather proxy). `npm run deploy` builds once, uploads an atomic release with rsync, deploys the Worker only when it changed, purges the Cloudflare cache, and runs smoke tests ([deployment](../../documentation/hosting/deployment.md)). Production moved from Netlify to this setup on 2026-10-09 ([migration](../../documentation/hosting/migration.md)).

* Security headers (the resource-audited Content-Security-Policy covering Matomo, Giscus, YouTube and Vimeo embeds, Cloudflare Turnstile, Pagefind's WASM index, and OpenFreeMap), historical 301 redirects, and all cache lifetimes live in `public/.htaccess`.
* Historical redirects MUST NOT be removed without review; this is a twenty-year-old URL structure.
* New dynamic endpoints belong in the Worker under `/api/*`, not in a separate service and not as server-side rendering.
* Secrets are Worker secrets (`npx wrangler secret put`) or entries in the git-ignored `.env`. Never commit them.
* Cloudflare Cache Rules and the www redirect are code in `src/scripts/deploy/cache-rules.ts`. Change them there, not only in the dashboard.
* Netlify is no longer part of the stack. Do not add `netlify.toml`, `netlify-cli`, or Netlify Functions back. The contact-form helpers that the old Netlify Function shared live under `src/workers/api/`.
