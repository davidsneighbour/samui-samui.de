# Build, release, and deploy workflows

What happens when you run `npm run build`, `npm run release`, and `npm run deploy`. The diagrams follow the scripts in `package.json`, `.release-it.ts`, and `src/scripts/deploy/deploy.ts`. When one of these changes, update the matching diagram in the same change set.

The diagrams use Mermaid. GitHub and the local [documentation server](documentation-server.md) (`npm run dev:docs`) render them.

## `npm run build`

`npm run build` runs `npm run validate && npm run build:ogimages && astro build --timings && npm run audit:ahrefs`. Every step must succeed before the next one starts; the first failure stops the build.

```mermaid
flowchart LR
  start(["npm run build"]) --> validate

  subgraph validate ["npm run validate"]
    direction TB
    v1["validate:package<br>package.json matches src/packages fragments"]
    v2["validate:content<br>astro check"]
    v3["validate:taxonomies"]
    v4["validate:related-posts"]
    v5["validate:worker<br>wrangler types --check + tsc"]
    v1 --> v2 --> v3 --> v4 --> v5
  end

  validate --> social["build:ogimages<br>missing and outdated social images"] --> astro

  subgraph astro ["astro build --timings"]
    direction TB
    a1["Sync content collections"]
    a2["Render pages to dist/<br>remark and rehype plugins"]
    a3["Sitemap integration<br>sitemap-index.xml"]
    a4{"Pagefind: content<br>fingerprint unchanged<br>and cache present?"}
    a5["Copy cached index<br>to dist/pagefind/"]
    a6["Rebuild index<br>and refresh cache"]
    a1 --> a2 --> a3 --> a4
    a4 -- "yes" --> a5
    a4 -- "no, or PAGEFIND_FORCE_REBUILD=1" --> a6
  end

  astro --> ahrefs["audit:ahrefs<br>dist/ahrefs-audit-sample.txt"]
  ahrefs --> done(["dist/ ready"])
```

`npm run build:nocache` sets `PAGEFIND_FORCE_REBUILD=1`, so Pagefind always rebuilds its index. Details: [Social images](features/social-images.md), [Quality gates](quality-gates.md) and [Pagefind search](features/search.md).

## `npm run release`

`npm run release` runs `release-it --config .release-it.ts --ci`. The shared settings come from `@dnbhq/release-config`; `.release-it.ts` adds the version-bump rule for `content(new)`.

```mermaid
flowchart LR
  start(["npm run release"]) --> pre{"On main and<br>working tree clean?"}
  pre -- "no" --> stop(["Stop, nothing changed"])
  pre -- "yes" --> bump

  subgraph bump ["Choose the next version"]
    direction TB
    b1["Read commits since<br>the latest tag"]
    b2{"Breaking<br>change?"}
    b3{"feat or<br>content(new)?"}
    b1 --> b2
    b2 -- "yes" --> major["major"]
    b2 -- "no" --> b3
    b3 -- "yes" --> minor["minor"]
    b3 -- "no" --> patch["patch"]
  end

  bump --> files["Update version in package.json<br>and write CHANGELOG.md"]
  files --> commit["Commit<br>chore(release): vX.Y.Z"]
  commit --> tag["Tag vX.Y.Z"]
  tag --> push["git push --follow-tags"]
  push --> gh["Create GitHub release<br>token: GITHUB_TOKEN_CONTENT_PRIVATE"]
  gh --> done(["Released, nothing<br>published to npm"])
```

`npm run release:dry` shows the same steps without changes to git or GitHub. `release:patch`, `release:minor`, and `release:major` force the version step. The shared config also has a `before:git:release` hook for `CITATION.cff`; this repository has no such file, so the hook does nothing here.

## `npm run deploy`

`npm run deploy` runs `node ./src/scripts/deploy/deploy.ts` in three phases. The dotted boxes are optional steps and the flags that control them. Any error stops the deploy at once. If the upload fails before the switch, the new release directory is removed and the live site stays unchanged.

```mermaid
flowchart LR
  start(["npm run deploy"]) --> prepare

  subgraph prepare ["1. Prepare"]
    direction TB
    env["Load .env"]
    cfg{"DreamHost and Cloudflare<br>config complete?"}
    fail(["Stop before<br>anything is built"])
    check["npm run check<br>format, lint, validate, test"]
    rel{"--release and commits<br>after the latest tag?"}
    release["npm run release"]
    build["npm run build"]
    dist["Validate dist/<br>required files, 1000+ HTML pages,<br>canonical URL, version matches"]
    confirm{"Publish this build?<br>skipped with --yes"}
    cancel(["Cancelled"])
    env --> cfg
    cfg -- "no" --> fail
    cfg -- "yes" --> check --> rel
    rel -- "yes" --> release --> build
    rel -- "no" --> build
    build --> dist --> confirm
    confirm -- "no" --> cancel
  end

  prepare -- "yes, publish" --> publish

  subgraph publish ["2. Publish"]
    direction TB
    rules["Sync Cloudflare cache<br>and redirect rules"]
    strategy{"Upload strategy"}
    u1["Inspect DreamHost:<br>live release, release list"]
    u2["rsync into a new release directory,<br>unchanged files hard-linked"]
    u3["Verify release:<br>required files, file count"]
    u4["Switch the public symlink<br>to the new release"]
    u5["Prune old releases"]
    direct["rsync straight into<br>the web directory"]
    worker{"Worker bundle or<br>wrangler.jsonc changed?"}
    wdeploy["wrangler deploy"]
    rules --> strategy
    strategy -- "atomic (default)" --> u1 --> u2 --> u3 --> u4 --> u5 --> worker
    strategy -- "direct" --> direct --> worker
    worker -- "yes" --> wdeploy
  end

  publish --> verify

  subgraph verify ["3. Verify and report"]
    direction TB
    purge["Purge Cloudflare cache<br>changed URLs, html tag,<br>everything, or none"]
    smoke["Smoke tests<br>against the live site"]
    warm["Warm high-value<br>and changed pages"]
    report["Deployment report"]
    ok{"Live deploy and<br>smoke tests passed?"}
    social(["Social media reminder<br>with new posts"])
    finish(["Exit, code 1<br>if smoke tests failed"])
    purge --> smoke --> warm --> report --> ok
    ok -- "yes" --> social
    ok -- "no" --> finish
  end

  classDef optional stroke-dasharray: 5 5
  class check,release,rules,worker,wdeploy,smoke,warm optional
```

Flags for the optional steps: `--skip-checks` (quality checks), `--release` (release first), `--skip-build` (reuse `dist/`), `--rules` or `npm run deploy:full` (Cloudflare rules), `--skip-worker` or `npm run deploy:site` (Worker), `--force-worker` (deploy the Worker without a change), `--purge=…` (cache purge mode), `--no-smoke`, and `--no-warm`. With `--dry-run`, rsync only lists what it would upload, and nothing is activated, purged, or deployed; the smoke tests, warming, and reminder are skipped. `npm run deploy:worker` runs only the Worker step. Details: [Deployment](hosting/deployment.md) and [Caching and invalidation](hosting/caching.md).
