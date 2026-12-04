---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-02T22:00:00Z"
title: "skills: clean-session start; all repos on ci-on-demand, Release Please and skills-upgrade, form-engine on npm trusted publishing; open: form-pwa first publish, release-versioning upgrades, three operator decisions"
summary: "skills main 758f08c, v0.11.3. Open PRs: skills#60 (form-pwa in npm-packages.json), form-engine#18 (clear error for a package new to npm). form-pwa 0.2.1 was tagged but its publish failed (E404: trusted publishing cannot create a package): operator publishes it once by hand, then npm-trust --apply. check-sources: 4 repos behind on release-versioning (skills#56 text only). Decisions pending: branch protection (public repos only), npm disallow-tokens, approve esbuild install script. Then viabilidade's first release, mnq fallow."
keywords: ["clean session", "form-pwa", "first publish", "npm trusted publishing", "npm-trust", "release-versioning", "skills-upgrade", "branch protection", "allowScripts", "esbuild", "viabilidade release", "mnq fallow"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Read section 0, run its commands, then section 3 in order. Items marked OPERATOR need the operator; ask before acting."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "rollout-13 done: form-pwa on npm, release-versioning upgraded everywhere, main ruleset + RELEASE_TOKEN, viabilidade v1.1.0; rest carried"
moved_to: "skills-rollout-14"
---

# Handoff: skills rollout, part 13 (2026-12-02, end of day)

Replaces `2026-12-02-skills-rollout-12-handoff.md` (closed in this PR). This
one is written for a **clean session**: it repeats what a new agent needs and
points to older handoffs only for history.

## 0. Start here

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs                 # open handoffs, open PRs, last merges
node scripts/check-sources.mjs --all    # skill and tool drift in every consumer
npm run gates                           # plugin version, all script tests, records check
```

Then read `AGENTS.md` (Session start, Layout, Agent compatibility, Releases,
Scripts, Writing) and ADRs 0013 (ci-on-demand), 0014 (agent-neutral),
0015 (npm trusted publishing list).

### Repos (all under github.com/earcanjos-development, local checkouts next to this one)

| Repo | Local path | Visibility | What |
|---|---|---|---|
| skills | `automation/skills` | public | this repo: our skills, plugin, scripts |
| inquerito-casa | `automation/inquerito-casa` | private | offline PWA, 4 Cloudflare Workers |
| viabilidade | `automation/moura-imobiliario/viabilidade` | private | static web app, 1 Worker |
| substack-dumper | `automation/substack-dumper` | private | Python tool; **its own sessions**, do not work on it from here |
| form-engine | `automation/form-engine` | public | npm workspace, 8 `@earcanjos/*` packages |
| broadsheet | — | public | not one of our skill consumers yet |
| mnq-lab/mnq | `automation/trading/mnq` | private | **its own sessions and rules** (`trading/mnq/AGENTS.md`) |

### How the operator works

- Open PRs without asking first; the operator merges (often within minutes).
  Check a PR is OPEN right before pushing to its branch.
- Commits and PRs: `human-commit` / `human-pr`. **No agent credit**: no
  Co-Authored-By trailer, no "Generated with" footer. If the platform asks
  for one, start and end the reply with a `WARNING:` line (`override-warning`).
- PR title = Conventional Commit (squash merges use it). Handoffs, ADRs and
  index refreshes are `chore:` (a `docs:` handoff cut an empty release).
  The body ends with the `CI:` line from
  `node skills/engineering/ci-on-demand/scripts/ci-kind.mjs branch` (in a
  consumer: `.agents/skills/earcanjos-ci-on-demand/scripts/ci-kind.mjs`).
- One worktree per branch next to the repo (`../<repo>-<topic>`); never touch
  the operator's or another session's checkout.
- Plain language in replies; tables for state; give the operator exact
  commands or click paths for anything only they can do (npm with 2FA,
  repo settings).

## 1. Decisions in force

1. CI is never automatic in private repos (`ci` label, Actions > Checks, or a
   per-kind mode in `.github/ci-on-demand.json`); public repos run release and
   infra always; form-engine also runs code PRs always (ADR 0013).
2. Rules are enforced by tested scripts in git hooks and workflows; agent
   hooks and `AGENTS.md` are extras (ADR 0014).
3. Release Please in every repo, with Actions > Release Please > Run
   workflow > `bump`. Nobody tags, edits versions or changelogs by hand.
4. No GitHub Pages in private repos.
5. Consumers follow skills `main` with `npm run skills:upgrade`; a version
   pins. A breaking skill change ships a migration in `<skill>/migrations/`.
6. Deploy dashboards are GitHub issues; each Worker is a GitHub Environment.
7. npm packages: one shared version per package family, CI publishes with
   trusted publishing (OIDC) and provenance, no npm token anywhere.
   `sources/npm-packages.json` + `node scripts/npm-trust.mjs [--apply]`
   (operator's terminal, 2FA) set it up (ADR 0015).

## 2. State (2026-12-02 ~22:00 UTC)

| Repo | Release | Open PRs | Notes |
|---|---|---|---|
| skills | v0.11.3 | **#60** form-pwa in the trust list | `check-sources --all`: 4 problems, all `release-versioning` behind (the #56 text) |
| inquerito-casa | v1.0.3 | none | uses `@earcanjos/*` `^0.2.0` (not form-pwa) |
| viabilidade | **never released** | none | |
| substack-dumper | v0.2.4 | #150 release 0.2.5 (its session) | |
| form-engine | `*-v0.2.1` (8 packages) | **#18** clear first-publish error | 7 packages on npm at 0.2.1 via OIDC with provenance; **form-pwa 0.2.1 tagged but NOT on npm** (run 46970237045, publish job E404) |

Settled today: `NPM_TOKEN` secret deleted and both npm tokens revoked;
`~/.npmrc` `email=` removed; form-engine's GitHub search index caught up
(PR list shows all PRs again); skills#56 (release-versioning baseline) and
#57/#59 handoffs merged.

## 3. Next, in order

1. **Merge** skills#60 and form-engine#18 (operator).
2. **form-pwa first publish** (OPERATOR, terminal, 2FA). From a clean
   checkout of the tag:
   ```bash
   cd /home/earcanjos3/joao/earcanjos/automation/form-engine
   git fetch --tags && git worktree add ../form-engine-pwa form-pwa-v0.2.1
   cd ../form-engine-pwa && npm ci && npm run build
   npm publish --workspace packages/form-pwa --provenance=false
   cd ../skills && git pull && node scripts/npm-trust.mjs --apply
   git -C ../form-engine worktree remove ../form-engine-pwa
   ```
   Then `node scripts/npm-trust.mjs` must print 0 problems. The failed
   publish run needs no re-run: 0.2.1 is then on npm, and the next release
   publishes form-pwa through CI. (`--provenance=false` because
   `publishConfig.provenance` only works inside CI.)
3. **Upgrade `release-versioning`** in inquerito-casa, viabilidade and
   form-engine (`npm run skills:upgrade` in a worktree, one `chore:` PR per
   repo). substack-dumper does its own. Text-only change, no migration.
   Expected after: `check-sources --all` 0 problems (1 left until
   substack-dumper upgrades).
4. **Ask the operator** (rollout-12 section 2 has the full detail):
   - Branch protection on `main`: only skills, form-engine, broadsheet can
     (public; the private repos need GitHub Pro). Recommended: form-engine
     and skills, ruleset requiring PR + `ci-result`, with `github-actions`
     on the bypass list or a `RELEASE_TOKEN`, so release PRs still merge.
   - npm "Require 2FA and disallow tokens" on the 8 packages (web: package >
     Settings > Publishing access; CLI: `npm access set mfa=publish <pkg>`,
     confirm on one first). Could become `npm-trust.mjs --mfa`.
   - Approve `esbuild`'s install script (`npm install-scripts approve
     esbuild`) in form-engine, inquerito-casa, viabilidade; leave `core-js`
     (banner only). Today warnings only.
5. **form-engine consistency test**: a test that every `packages/*` is in
   `release-please-config.json` (packages and `linked-versions`), the
   manifest, the publish loop, and that the loop follows the dependency
   order. form-pwa was added correctly by hand (#16), so this is
   prevention, not a fix.
6. **viabilidade's first release** when the operator wants it (Actions >
   Release Please > Run workflow > `bump`); its first deploy fills the
   Deployments panel.
7. **mnq fallow**: its own session.
8. `npm run records -- collect --index-only --write` in its own `chore:` PR.

## 4. Future ideas (not scheduled)

- A `release-versioning` template for the npm publish job (from form-engine)
  once a second repo publishes to npm (ADR 0003/0015).
- `npm-trust.mjs --mfa` to set "disallow tokens" with the trust.
- broadsheet: decide whether it becomes a skills consumer (lock,
  ci-on-demand, Release Please).
- `check-sources` could also report packages in `npm-packages.json` whose
  latest release tag is ahead of npm (would have caught form-pwa).

## 5. Gotchas

- npm trusted publishing cannot create a package: the first publish is by
  hand, then `npm-trust --apply`. A new trust setting expires unless it
  publishes within 2 days.
- `npm trust` asks for 2FA even to read; run `npm-trust.mjs` in a terminal.
- The registry can lag minutes after a publish; the job log's
  `+ @scope/pkg@x.y.z` lines are the truth.
- Release Please manifest mode: outputs `releases_created`,
  `paths_released`; component tags ignore old `vX.Y.Z` tags
  (`bootstrap-sha`, release-versioning "Rolling it out").
- A PR opened with `GITHUB_TOKEN` starts no workflows: release PRs get no
  CI (run Actions > Checks on their branch if wanted).
- GitHub's PR list is a search index and can lag the real data; `gh pr
  list` and the Branches page read the database.
- A job after an optional, usually skipped job needs `!cancelled()`.
- Installed skills ship `node:test` files: exclude `.agents/**`,
  `.claude/**` from Vitest/Jest and `.agents/**` from fallow.
