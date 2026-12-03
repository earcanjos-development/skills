## A repo joins: the order

Our steps for bringing a repo onto the shared setup, in the order that
avoids rework. Each step names the skill that holds the detail; this page
only says what comes first and what to check. Do each step as its own PR in
the repo unless it says otherwise.

| # | Step | Detail in | Done when |
|---|---|---|---|
| 1 | Skills: copy the `skills:*` scripts and `config` from `package.json` in inquerito-casa, form-engine or viabilidade, install the skills, commit `skills-lock.json` | README, `skills-upgrade` | `npm run skills:upgrade` prints nothing to do |
| 2 | In **this** repo, same day: add the repo to `sources/consumers.json` (with `fallow` if it pins fallow) | AGENTS.md, Releases | `node scripts/check-sources.mjs --all` lists the repo |
| 3 | CI: `ci-setup.mjs detect`, then `ci-setup.mjs apply --budget <budget> --gates "<cmd>"` (config, workflows, git hook) | `ci-on-demand` | `ci-setup.mjs check` passes; a code PR gets a `kind:*` label (and `ci-result` on `public`/`private`) |
| 4 | Releases: Release Please config, manifest, `release-please.yml`, PR title check, repo settings | `release-versioning`, `references/github.md` | `gh workflow run release-please.yml -f bump=auto` is green |
| 5 | Deploys (apps only): one GitHub Environment per target, deploy dashboard issue | `deploy-on-release` | a merged release PR deploys |
| 6 | Protect `main` (public repos; private ones need a paid plan): ruleset, then `RELEASE_TOKEN` | `release-versioning`, `references/github.md`, "Protect `main`" | `bump=auto` still green with the token |
| 7 | npm (repos that publish): publish job, first hand publish of each new package, then in **this** repo add it to `sources/npm-packages.json` and run `node scripts/npm-trust.mjs --apply` (your terminal, 2FA), then `npm access set mfa=publish` | `release-versioning`, `references/npm.md`; ADR 0015 | `node scripts/npm-trust.mjs` prints every package as ok |
| 8 | First release: Actions, Release Please, Run workflow, `bump` | `release-versioning` | a tag and a GitHub release exist |

Notes from the repos that went first:

- Step 4 before 6: with `main` protected and no token yet, the `bump` push
  fails (`release-versioning`, "Reading a run").
- Step 6: the GitHub Actions app cannot be a ruleset bypass actor (HTTP 422,
  skills and form-engine, 2026-12-03). The admin role plus `RELEASE_TOKEN`
  is the way.
- Step 7: trusted publishing cannot create a package (form-pwa, 2026-12-02:
  E404 on its first release). Set trust within 2 days of the next release,
  or it expires.
- Step 8 on an app deploys to production when the release PR merges. Merge
  it only when you want it live.
