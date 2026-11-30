# Deploy on release, with a dashboard issue for manual deploys

Date: 2026-11-30. Decided by: operator ("I want Option A", plus a GitHub
dashboard to deploy all or each Worker on click, extensible when brands are
added or removed).

## Context

inquerito-casa (four brand Workers) and viabilidade deploy through
Cloudflare Workers Builds, which builds and deploys on every push to `main`
and previews every PR push. Merging ten PRs cost up to forty production
builds. Cloudflare's commit-message skip (`[CF-Pages-Skip]` and similar)
works on Pages only, and a `[skip ci]` message also skips GitHub Actions.
Changing the deploy command to `wrangler versions upload` stops promotion but
not the builds.

## Decision

1. Disconnect Workers Builds; deploy only from GitHub Actions
   (`wrangler deploy` with an API token).
2. Release Please's workflow calls the deploy workflow with `all` when it
   reports `release_created`.
3. Manual deploys go through a **Deploy dashboard** issue (one tick box per
   target, plus Deploy all, a status table) or `workflow_dispatch`. Only
   users with write access can deploy; the workflow checks.
4. Targets are the `wrangler.jsonc` / `wrangler.<id>.jsonc` files at the repo
   root, so the dashboard follows added or removed brands.
5. The templates ship in the new always-on skill
   `engineering/deploy-on-release`. The script is stdlib only and vendored to
   `.github/scripts/`; two repos use it (ADR 0003).

## Consequences

- The operator adds two secrets and disconnects Workers Builds per Worker.
- PR preview URLs from Cloudflare stop. An opt-in preview (a label running
  `wrangler versions upload`) is a later change if wanted.
- Production now changes only on a release or a deliberate tick.
