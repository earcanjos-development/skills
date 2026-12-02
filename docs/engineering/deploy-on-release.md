## What it does

`deploy-on-release` moves production deploys off every merge and onto the release. The host's own Git builds are switched off; GitHub Actions deploys when the Release Please PR merges, or when someone with write access ticks a box on the **Deploy dashboard** issue. For Cloudflare Workers it ships two templates: `deploy-workers.yml` and `deploy-dashboard.mjs` (Node stdlib).

## When to reach for it

When a repo's host builds or deploys on every push to `main` and build minutes or surprise production changes are the problem, or when adding or removing a deploy target (a brand's `wrangler.<id>.jsonc`). It builds on `release-versioning`.

## Common questions

**Why not `[skip ci]` in the commit message?**

It also skips GitHub Actions (verify, Release Please), breaks conventional PR titles, and Cloudflare honours its skip prefixes on Pages only, not Workers.

**How does the dashboard know the brands?**

It reads every `wrangler.jsonc` and `wrangler.<id>.jsonc` at the repo root. A push that adds or removes one re-renders the rows.

**Can anyone deploy by ticking a box?**

No. The workflow checks the person who edited the issue has write access, and ignores the tick otherwise.

**What do I have to do by hand?**

Add the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets, disconnect Workers Builds in each Worker, and pin the dashboard issue once it appears.

**Where do I see what is live?**

On the dashboard issue, and on the repo page under **Deployments**: one GitHub Environment per Worker with its live URL and history.

## It's working if

- Merging a feature PR starts no build on Cloudflare.
- Merging the Release Please PR deploys every Worker once.
- The dashboard lists exactly the repo's Wrangler configs, and a tick deploys.
- The repo page's Deployments panel lists each Worker with its live URL.
