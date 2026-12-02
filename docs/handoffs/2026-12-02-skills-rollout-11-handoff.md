---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-02T18:00:00Z"
title: "skills: all repos current, form-engine on Release Please with npm trusted publishing; next: small gaps, viabilidade's first release, mnq fallow"
summary: "skills main 207c259 (v0.11.2). check-sources --all: 0 problems across 5 consumers. form-engine adopted ci-on-demand, Release Please (7 linked packages) and npm trusted publishing; 0.2.1 published from CI via OIDC with provenance; NPM_TOKEN secret deleted and both npm tokens revoked. Open: skills#56 (release-versioning adoption baseline). Next: form-engine guard for new packages, branch protection decision, viabilidade's first release, mnq fallow."
keywords: ["form-engine", "npm trusted publishing", "npm-trust.mjs", "npm-packages.json", "release please linked-versions", "node-workspace", "provenance", "github search index", "bootstrap-sha", "ci-on-demand public"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs and node scripts/check-sources.mjs --all, then section 4 in order."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "rollout-11 gaps answered with exact repos and places in rollout-12"
moved_to: "skills-rollout-12"
---

# Handoff: skills rollout, part 11 (2026-12-02, evening)

Replaces `2026-12-02-skills-rollout-10-handoff.md` (closed in this PR). Its
section 0 ("Start", where things live, how the operator works) and section 1
(decisions in force) still hold; read them there. This file adds what
changed since, the gaps found, and the next tasks.

## 0. Start

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all   # expected: 0 problem(s)
npm run gates
```

## 1. New decisions (operator, 2026-12-02)

- Published npm packages follow the practice of larger projects: one shared
  version for a tightly coupled package family (`linked-versions`), CI on
  every code PR of a published library (`ci-on-demand` budget `public`,
  `code: always`), npm trusted publishing (OIDC) with provenance, no npm
  token anywhere.
- Trusted publishing is set from one list and one script, not a skill
  (ADR 0015): `sources/npm-packages.json` + `node scripts/npm-trust.mjs
  [--apply]`, run in the operator's terminal (npm asks for 2FA even to read).
- Handoff, ADR and index PRs are titled `chore:` (AGENTS.md, #53): a
  `docs:` handoff cut the empty release 0.11.2.

## 2. State (2026-12-02 ~18:00 UTC)

| Repo | Release | Open PRs | State |
|---|---|---|---|
| skills | v0.11.2 | #56 | `check-sources --all`: 0 problems (5 consumers) |
| inquerito-casa | v1.0.2 | none | current; 4 GitHub Environments live; depends on `@earcanjos/*` `^0.2.0` (gets 0.2.1) |
| viabilidade | never released | none | current; Environments appear on its first deploy |
| substack-dumper | v0.2.3 | #148 release 0.2.4, #149 handoff (its own session) | current |
| form-engine | `forms-v0.2.1` (+ one tag per package) | none | Release Please (manifest, 7 packages linked, `node-workspace`), publish job in `release-please.yml` (environment `npm`, OIDC, publishes released paths dependencies first, skips versions already on npm), ci-on-demand `public` with `code: always`, pre-push gates, PR-title check. 0.2.1: all 7 on npm with `_npmUser` "GitHub Actions" + trusted publisher + provenance. No secrets; both npm tokens revoked. In `consumers.json` and `npm-packages.json`. |

PRs this round: skills#53 (chore titles for handoffs), #54 (form-engine in
consumers.json), #55 (npm-trust), form-engine#12 (adoption), #13 (llms.txt,
another session), #14 (release 0.2.1), #15 (drop NPM_TOKEN).

## 3. Gaps found (not yet fixed)

1. **form-engine: adding a package touches four places** (`packages/*`,
   `release-please-config.json` packages + `linked-versions` components,
   `.release-please-manifest.json`, the publish order in
   `release-please.yml`) plus `sources/npm-packages.json` in this repo.
   `packages/README.md` lists the steps; nothing checks them. Cheapest fix:
   a form-engine test that compares the workspace packages with the release
   config, manifest and publish loop (and derive the publish order from the
   dependency graph instead of a hard-coded list).
2. **form-engine `main` is not protected.** Optional (operator's call; no
   repo of ours is protected). If yes: require PR + `ci-result`, and add a
   `RELEASE_TOKEN` (GitHub App token) so the release PR and bump button
   keep working.
3. **Per-package npm setting** "Require 2FA and disallow tokens" (Publishing
   access) not set. Optional hardening; operator's call.
4. **GitHub search index for form-engine stuck at #13** since ~12:00 UTC
   (PRs #14, #15 missing from the Pull requests list; API, tab counter and
   `gh pr list` see them). GitHub-side; overlapped the "Webhooks and Actions"
   incident. If still stuck: GitHub Support, "reindex repository". Until
   then find PRs via the Branches page or `gh pr list`.
5. **npm install-scripts warnings** in form-engine's CI (`core-js`,
   `esbuild` postinstall "not yet covered by allowScripts", npm 11). Harmless
   today; decide whether to approve them (`npm install-scripts approve`) or
   leave.
6. **Operator's `~/.npmrc` has an obsolete `email=` key** (warning on every
   npm command): `npm config delete email`.
7. **The publish-on-release workflow lives only in form-engine.** Per
   ADR 0003/0015 it becomes a `release-versioning` template when a second
   repo publishes to npm.

## 4. Next, in order

1. Merge skills#56 (release-versioning: baseline a repo that already
   released, with the dry-run check). It releases a patch.
2. form-engine gap 1 (consistency test for new packages), one PR there.
3. Decide gaps 2, 3 and 5 with the operator; act on the answers.
4. viabilidade's first release (manifest 1.0.0, never tagged): when the
   operator wants it, Actions > Release Please > Run workflow > `bump`.
   Its first deploy also fills its Deployments panel.
5. mnq fallow: its own session and rules (`trading/mnq/AGENTS.md`,
   `node trading/mnq/.agents/scripts/resume.ts`).
6. Housekeeping: `npm run records -- collect --index-only --write` in a
   `chore:` PR of its own.

## 5. Gotchas from this round

- `npm trust` needs a logged-in maintainer with 2FA, even for `list`; with
  captured output the 2FA link is invisible. `npm-trust.mjs` prints it and
  waits; outside a terminal it exits with the link.
- A new trusted publisher expires unless it publishes within 2 days: run
  `--apply` shortly before merging a release PR.
- npm's registry can lag minutes after a publish (`latest` still old,
  version 404): the job log's `+ @scope/pkg@x.y.z` lines are the truth.
- Release Please in manifest mode outputs `releases_created` and
  `paths_released`; `release_created` is only for the root path.
- Component tags (`form-core-v0.2.1`) ignore older `v0.2.0` tags:
  `bootstrap-sha` and the manifest must point at the last hand release
  (skills#56).
- The bypass-2FA npm tokens lose direct publish in January 2027 (GitHub
  changelog 2026-07-31); trusted publishing is the replacement.
