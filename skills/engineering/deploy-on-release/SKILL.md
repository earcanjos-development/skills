---
name: deploy-on-release
description: Deploy production when a release is cut, not on every merge, so ten merged PRs cost one build and one deploy. Covers Cloudflare Workers (a GitHub Actions deploy called from Release Please, plus a Deploy dashboard issue with one tick box per Worker) and how to stop the host's own Git builds. Use when a repo's host builds or deploys on every push to main, when build minutes run short, or when adding or removing a deploy target.
---

# Deploy on release

Merging a PR changes `main`; it does not ship. Production changes when a
release is cut (`release-versioning`: merging the Release Please PR), or when
someone with write access asks for it. Everything else builds nothing on the
host.

## The rules

1. **One deploy path, from CI.** Turn off the host's own Git builds for
   production (Cloudflare Workers Builds, Pages Git integration, Netlify,
   Vercel). Two paths deploy twice and race.
2. **Release deploys everything.** The deploy job lives in the same workflow
   as Release Please and runs when it reports `release_created`. A separate
   `on: release` workflow never fires: events made with `GITHUB_TOKEN` start
   no workflows.
3. **Manual deploys are one tick or one form.** A dashboard issue (below)
   and `workflow_dispatch` deploy `main` to any target, gated on write access.
4. **Targets come from files, not lists.** Each deploy target is one config
   file; the workflow and dashboard read the files. Adding a brand never
   edits the workflow.
5. **PRs are checked, not deployed.** The gates run locally and, on
   GitHub, when the PR needs it or someone asks (`ci-on-demand`). Previews
   are opt-in, not on every push.
6. **Commit-message skips are not the plan.** `[skip ci]` also skips GitHub
   Actions (verify, Release Please) and breaks conventional PR titles. Cloudflare's
   `[CF-Pages-Skip]` works for Pages only, not Workers.

## Cloudflare Workers

Copy both templates into the repo, unchanged except where marked:

| Template | Goes to |
|---|---|
| [templates/deploy-workers.yml](./templates/deploy-workers.yml) | `.github/workflows/deploy-workers.yml` |
| [templates/deploy-dashboard.mjs](./templates/deploy-dashboard.mjs) | `.github/scripts/deploy-dashboard.mjs` |
| [templates/deploy-dashboard.test.mjs](./templates/deploy-dashboard.test.mjs) | `.github/scripts/deploy-dashboard.test.mjs` |

Then:

1. **Targets:** every `wrangler.jsonc` (target `default`) and
   `wrangler.<id>.jsonc` at the repo root. Each config's `build.command`
   builds that target; `wrangler deploy` runs it.
2. **wrangler** pinned exactly in `devDependencies`.
3. **Tests:** add `node --test .github/scripts/deploy-dashboard.test.mjs` to
   the PR checks. If the repo runs Vitest, exclude `.github/**` (those are
   `node:test` files). The tests keep fallow's complexity gate green on the
   script.
4. **Release Please calls the deploy.** In `release-please.yml`, give the
   step `id: release`, expose `release_created`, and add:

   ```yaml
     deploy:
       needs: release-please
       if: needs.release-please.outputs.release_created == 'true'
       permissions:
         contents: read
         issues: write
       uses: ./.github/workflows/deploy-workers.yml
       with:
         targets: all
       secrets: inherit
   ```

5. **The operator, once** (the agent cannot):
   - repo secrets `CLOUDFLARE_API_TOKEN` (an API token with
     *Workers Scripts: Edit*) and `CLOUDFLARE_ACCOUNT_ID`;
   - in each Worker: *Settings > Builds > Disconnect* (Workers Builds off);
   - after the first merge, pin the **Deploy dashboard** issue.

### The dashboard

The first run (merging the setup PR) opens an issue labelled
`deploy-dashboard`: one tick box per target plus **Deploy all**, and a table
of status, live URLs, commit, time and run for each. Ticking a box starts the
workflow, which clears the box, queues the targets, deploys `main`, and
rewrites the table. Ticks by people without write access are ignored. A push
that changes a `wrangler*.jsonc` file re-renders the rows, so added or removed
targets appear without any edit here.

Each deploy job also runs in a GitHub Environment named after its target,
with the live URL, so the repo page lists every Worker's latest deploy
(Deployments). Basic environments are free on private repos; protection
rules, environment secrets and variables need a paid plan there, and we use
none. Repos that took the template before 2026-12-02 get it through the
skill's migration `0001-environments` on `npm run skills:upgrade`.

Ticking several boxes within seconds starts one run per edit. The workflow
keeps one waiting run (`concurrency`, no cancel in progress), so GitHub
cancels the older waiting ones: those cancelled runs are expected. The run
that goes ahead reads every tick still on the issue and deploys them all
(inquerito-casa, 2026-12-01: three cancelled, one run deployed four
Workers).

### Cloudflare gotchas

- **The first deploy creates the Worker.** A new `wrangler.<id>.jsonc` needs
  no dashboard step; the token needs *Workers Scripts: Edit*.
- **Custom domains in config:** `"routes": [{ "pattern": "<sub>.<zone>",
  "custom_domain": true }]` makes `wrangler deploy` create the domain, DNS
  record and certificate. The token then also needs *Zone > Workers Routes >
  Write* on that zone.
- **A `routes` list replaces the Worker's routes.** A Worker whose domains
  or routes were added by hand in the dashboard keeps no `routes` in its
  config, or the next deploy drops the hand-added ones.
- **Put only the domains a repo owns in its config.** When an apex or
  another subdomain of the zone serves something else, a test in the repo
  rejects any route outside `<label>.<zone>`, and `AGENTS.md` says so.
- **One brand list.** When builds read a brand list (`deploy.json`), a test
  checks it names the same ids as the `wrangler*.jsonc` files.
- **Disconnecting Git builds** removes Cloudflare's PR preview comments.

### Opting out

Delete the two files and the `deploy` job in `release-please.yml`, then
reconnect Workers Builds in the dashboard. Close the dashboard issue.

## Other hosts

Same rules, different deploy step: `wrangler pages deploy <dir>` for a Pages
Direct Upload project, `netlify deploy --prod`, `vercel deploy --prebuilt
--prod`. The dashboard script only knows Wrangler configs; extend it here
when a second host needs it.

## It's working if

- Merging a feature PR starts no build on the host.
- Merging the Release Please PR deploys every target once.
- The dashboard lists exactly the `wrangler*.jsonc` files, and a tick deploys.
- In use: earcanjos-development/inquerito-casa (four brand Workers) and
  earcanjos-development/viabilidade (one).
