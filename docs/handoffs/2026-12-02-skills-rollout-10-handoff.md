---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-02T10:30:00Z"
title: "skills: state of every repo after CI on demand, Release Please and skills-upgrade; next: form-engine adopts our versioning, viabilidade catches up, mnq fallow"
summary: "skills main f19b339, v0.11.1. Every app repo uses ci-on-demand, Release Please with bump buttons, and npm run skills:upgrade; inquerito-casa ran the first migration (GitHub Environments) and is fully current. Open: viabilidade#18 (its upgrade + fallow 3.52.0). form-engine (public, 7 npm packages, @earcanjos/form-*) does NOT use our versioning: hand-set 0.1.1 in every package, a hand-pushed v* tag publishes to npm, verify on every PR and push, no consumers.json entry. Next: form-engine adoption (Release Please manifest mode for the packages), then mnq fallow."
keywords: ["form-engine", "@earcanjos/forms", "npm publish", "release please manifest", "node-workspace", "ci-on-demand", "skills-upgrade", "migrations", "github environments", "check-sources", "fallow 3.52"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs and node scripts/check-sources.mjs --all, then section 4 in order. Section 4 step 2 (form-engine) needs the operator's answers to the questions listed there before any PR."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "rollout-10 done: form-engine adopted Release Please, ci-on-demand and npm trusted publishing; 0.2.1 published via OIDC; tokens removed"
moved_to: "skills-rollout-11"
---

# Handoff: skills rollout, part 10 (2026-12-02)

Replaces `2026-12-01-skills-rollout-9-handoff.md` (closed in this PR). This
file is meant to be enough on its own for a new session: read it, then the
files it names.

## 0. Start

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs                 # open handoffs, open PRs, last merges
node scripts/check-sources.mjs --all    # every consumer lock and tool pin vs upstream
npm run gates                           # plugin version, all script tests, records check
```

Then read, in order: `AGENTS.md` (Session start, Agent compatibility,
Releases, Writing), `.agents/adr/0013-ci-on-demand.md`,
`.agents/adr/0014-agent-neutral-skills.md`, this file.

### Where things live in this repo

| Path | What |
|---|---|
| `scripts/check-sources.mjs` | **check-sources**: each upstream's latest commit and tag; with `--all`, every lock in `sources/consumers.json` (read from GitHub, no clone needed) and every pinned tool (fallow, OpenSpec). `--used-by <skill>` lists the repos that pin a skill; `--lock <file>` adds a local lock. Release-pinned lock entries (`ref: vX.Y.Z`) are compared with the latest tag, the rest with `main`. A failed GitHub call prints `cannot check`, never `out of date` (#49). |
| `scripts/resume.mjs` | the session-start digest |
| `scripts/check-mcp-schemas.mjs` | starts an MCP server over stdio and fails on tool schemas non-Claude providers reject (ADR 0014). `--mcp-json <repo>/.mcp.json` or `-- <command>` |
| `scripts/migrations.test.mjs` | every `skills/*/*/migrations/` file is `NNNN-<slug>.mjs`, numbered without gaps, with a `.test.mjs` |
| `sources/sources.json`, `sources/consumers.json` | upstreams with pins; our repos that have a `skills-lock.json` |
| `.github/ci-on-demand.json` | this repo: budget `public`, gates `npm run gates` |
| `release-please-config.json`, `.release-please-manifest.json` | this repo's releases (node, `extra-files` for `plugin.json` and the README version) |

### How the operator works (unchanged, plus this round)

- Open PRs without asking for the draft first; the operator merges (often
  within minutes). Check a PR is OPEN right before pushing to its branch,
  and stop if it is not.
- Commits and PRs: `human-commit` / `human-pr`, no agent credit, no tool
  footer; when the platform asks for one, start and end the reply with a
  `WARNING:` line (`override-warning`).
- PR titles are Conventional Commits everywhere now (squash-only merges, PR
  title as the commit). The PR body ends with a `CI:` line: get it from
  `node <skills dir>/ci-on-demand/scripts/ci-kind.mjs branch`, do not guess.
- One worktree per branch, next to the repo (`../<repo>-<topic>`); never
  touch the operator's or another session's checkout (inquerito-casa's main
  checkout is on another session's branch `chore/retire-psa-remnants` with
  edits).
- Auto mode blocks `rm -rf` on scratch dirs and sometimes branch deletes;
  give the operator the command.

## 1. Decisions in force (operator, 2026-12-01/02)

1. CI is wanted, never by default in private repos, releases included.
   Asking: the `ci` label on a PR, Actions > Checks > Run workflow, or a
   per-kind mode in `.github/ci-on-demand.json` (ADR 0013).
2. Rules are enforced by tested scripts in git hooks and workflows; agent
   hooks and `AGENTS.md` are extras (ADR 0014).
3. Release Please in every repo, public and private, with Actions > Release
   Please > Run workflow > `bump` (patch/minor/major). Batching is fine:
   leave the release PR open; skipping a minor release is fine.
4. No GitHub Pages in private repos (optional on public ones).
5. Consumers follow skills `main` by default through
   `npm run skills:upgrade`; `npm run skills:upgrade 0.12.0` pins. No npm
   publishing of the skills.
6. A change that needs edits in consumer repos is breaking: `!` in the PR
   title, `BREAKING CHANGE:` note, and a migration with its test in the
   skill's `migrations/`.
7. Deploy dashboards stay GitHub issues (tick boxes start workflows);
   GitHub Environments add the Deployments panel.

## 2. State of every repo (2026-12-02 ~10:00 UTC)

| Repo | Visibility | Latest release | CI | Releases | Skills | Open |
|---|---|---|---|---|---|---|
| skills | public | v0.11.1 | CI, Checks (budget `public`: release and infra PRs always) | Release Please, node, tag + GitHub release by workflow | n/a | none |
| inquerito-casa | private | v1.0.2 | ci-on-demand, budget `private`, pre-push `npm run ci` | Release Please + bump, deploy after release, smoke after deploy (4 URLs) | 14 skills at skills `main`, current; migration 0001 recorded; fallow 3.52.0 | none (#33 merged) |
| viabilidade | private | none yet (manifest `1.0.0`, no tag) | same | same (1 URL) | 6 skills, behind (`deploy-on-release`), fallow 3.51.0 | **#18**: upgrade + migration 0001 + fallow 3.52.0 |
| substack-dumper | private | v0.2.2 | ci-on-demand, gates `scripts/dev/qa.sh --check`, versioned `.githooks` | Release Please (python), records `changelog: null` | 9 skills, current, `skills:upgrade` adopted | none (its own session) |
| form-engine | **public** | tags v0.1.0, v0.1.1 only (no GitHub releases) | `verify.yml` on every PR **and every push to main** | **not ours** (section 3) | 8 skills at old commits `9f09afb`/`9ec83c2`; **not in `consumers.json`** | none |
| mnq-lab/mnq, agents-compatibility | private (mnq-lab org) | — | — | — | in `consumers.json` | fallow in mnq: its own session |

Deploys: all four inquerito-casa Workers and the viabilidade Worker were
deployed on 2026-12-01 from the dashboards and answered HTTP 200.
inquerito-casa now has Environments `default`, `earcanjos`, `ediane`,
`moura` (the Deployments panel works). viabilidade gets them with #18.

`check-sources --all` right now: 2 problems, both fixed by viabilidade#18.

## 3. form-engine and our versioning (finding, not yet acted on)

`earcanjos-development/form-engine` (local: `../form-engine`) is the public
npm workspace that publishes `@earcanjos/form-core`, `form-geo`,
`form-media`, `form-pdf`, `form-types`, `form-zip` and the umbrella
`@earcanjos/forms`. inquerito-casa consumes them (D-019).

How it versions today:

- Every `packages/*/package.json` has `"version": "0.1.1"` set by hand; the
  root is `0.1.0`, private.
- `.github/workflows/publish.yml` runs on a pushed `v*` tag: `npm install`,
  build, test, then `npm publish --access public` for every package with
  the `NPM_TOKEN` secret. Runs: v0.1.0 (one failure, one success), v0.1.1
  success. npm has 0.1.0 and 0.1.1. `AGENTS.md` says to ask before pushing a
  tag. No GitHub releases, no changelog.
- `verify.yml` runs typecheck, build, tests and `fallow audit` on every PR
  and every push to `main` (the pattern ADR 0013 removed elsewhere).
- Merges are already squash-only with the PR title (good for Release
  Please). PR titles are conventional since #4.
- Since v0.1.1 `main` has two `feat:` (#6 form-core answer semantics, #7
  form-pdf layout) and one `fix:` (#8): unreleased, and every package would
  get the same bump today even if only one changed.
- Skills: no `release-versioning`, `ci-on-demand` or `skills-upgrade`; the
  lock is behind; fallow 3.51.0; the repo is missing from
  `sources/consumers.json`, so `check-sources --all` never sees it.

Recommended adoption (one form-engine PR plus one skills PR), **ask the
operator first** on the questions below:

1. **Release Please manifest mode**, one entry per package
   (`packages/form-core`, ... , `packages/forms`), `release-type: node`,
   the `node-workspace` plugin (bumps dependents such as `@earcanjos/forms`
   when a package they depend on releases), `bump-minor-pre-major: true`,
   tags `<component>-vX.Y.Z` (`include-component-in-tag: true`). Manifest
   seeded at `0.1.1` for each package.
2. **Publish from the release workflow**, not from a tag push: a tag pushed
   by `GITHUB_TOKEN` starts no other workflow, so the publish job lives in
   `release-please.yml`, gated on `releases_created`, and publishes only
   `paths_released` (`npm publish` in each released package). Keep
   `NPM_TOKEN`; consider npm trusted publishing (OIDC; the workflow already
   requests `id-token: write`) to drop the token. `publish.yml` goes.
3. **ci-on-demand**, budget `public` (Actions minutes are free on public
   repos, so release and infra always run; code on the `ci` label or keep
   `code: always` here since the packages ship to npm). Replace
   `verify.yml`; gates `npm run ci` = typecheck, build, test,
   `fallow audit --base`. Release mode `always`: checks run before
   publishing.
4. `skills-upgrade`, `release-versioning`, `ci-on-demand` installed;
   `npm run skills:upgrade`; fallow 3.52.0; `.fallowrc.json`
   `ignorePatterns: [".agents/**"]`; Vitest exclude `.agents/**`,
   `.claude/**`; `.github/ci-on-demand.json`.
5. Skills repo: add form-engine to `sources/consumers.json` (with
   `"fallow": {"package": "package.json"}`).
6. `release-versioning`'s SKILL.md already names manifest mode with
   `node-workspace` for Node monorepos; extend `references/github.md` with
   the publish-on-release job template if form-engine shows it works (ship
   it only if a second repo would use it, ADR 0003; otherwise keep it in
   form-engine).

Questions for the operator before the PR:

- Independent versions per package (recommended: only changed packages
  bump) or one shared version for all seven (`linked-versions` plugin)?
- First release after adoption: the pending `feat:`/`fix:` give
  `form-core` and `form-pdf` 0.2.0 and `form-geo` 0.1.2. OK, or a bump
  button for something else?
- Keep `NPM_TOKEN` or move to npm trusted publishing?
- `code` PRs: CI always (published packages) or on request?

## 4. Next, in order

1. **Merge viabilidade#18** (operator). Then `check-sources --all` should
   print 0 problems. Tick one dashboard box to see its Deployments panel.
   Remove the worktree `../moura-imobiliario/viabilidade-env` after.
2. **form-engine adoption** (section 3): ask the questions, then the two
   PRs. Worktree `../form-engine-versioning`.
3. **viabilidade's first release**: it has never released (manifest 1.0.0,
   no tag). Its next `feat:`/`fix:` opens a release PR; or run Release Please
   with `bump` when the operator wants one.
4. **mnq fallow** (rollout-7 leftover): its own session, its own rules
   (`trading/mnq/AGENTS.md`, `node trading/mnq/.agents/scripts/resume.ts`).
   Write findings into its handoff, not a PR from here.
5. Housekeeping: `npm run records -- collect --index-only --write` in a PR
   of its own to refresh `docs/handoffs/README.md`.

## 5. What was done in rollouts 8-9 (2026-12-01/02), for context

| PR | What |
|---|---|
| skills#32 | `ci-on-demand` + ADR 0013 |
| skills#33 | Release Please template with `bump`, `next-version.mjs` |
| skills#34 | `merge-safe-records` `"changelog": null` |
| skills#36 | this repo's own workflows; Changesets → Release Please; v0.8.0 tagged by the workflow |
| skills#37 | ADR 0014, `check-mcp-schemas.mjs`, CI-line warning for any author (v0.9.0) |
| skills#39, #40 | test runners skip `.agents`/`.claude`; release `checks` needs `!cancelled()` (v0.9.1) |
| skills#42 | (substack session) `uv.lock` TOML extra file; ce-compound with changelog off |
| skills#43 | `skills-upgrade` with migrations recorded one file each; tag-aware `check-sources` (v0.10.0) |
| skills#45 | fallow `ignorePatterns: [".agents/**"]` in `fallow-baseline` |
| skills#47 | GitHub Environments + first migration `deploy-on-release/0001-environments`; fallow pin 3.52.0 (v0.11.0) |
| skills#49 | `check-sources` no longer reports API failures as out of date (v0.11.1) |
| inquerito-casa#23, #24, #28, #33 | ci-on-demand, no push re-run, no Pages; skills upgrade + smoke; migration 0001 + fallow 3.52.0 |
| viabilidade#16, #17 | ci-on-demand; skills upgrade + smoke (#18 open) |
| substack-dumper#136-#141 | skills 0.9.1+, Release Please, ci-on-demand, versioned hooks, `skills:upgrade` (its session) |

## 6. Gotchas

- `ci-kind.mjs branch` gives the `CI:` line; #37's body guessed wrong.
- A job after an optional, usually skipped job needs `!cancelled()` in its
  `if`.
- Installed skills ship `node:test` files and are linked into
  `.claude/skills/`: exclude `.agents/**` and `.claude/**` from Vitest/Jest,
  and `.agents/**` from fallow, or the first skills upgrade fails the gates.
- `skills add <repo>#vX.Y.Z` records `ref` and `skills update` keeps it; `-y`
  only skips the scope question.
- Ticking several dashboard boxes quickly cancels older waiting runs; the
  run that goes ahead deploys every tick.
- fallow 3.51 and 3.52 both expose `symbol_impact` with a top-level `oneOf`:
  opencode needs `"tools": { "fallow_symbol_impact": false }`. Re-run
  `check-mcp-schemas.mjs` at each pin move.
- `check-sources` caches GitHub tree reads per commit; one failed call used
  to mark every skill at that commit stale (fixed in #49).
