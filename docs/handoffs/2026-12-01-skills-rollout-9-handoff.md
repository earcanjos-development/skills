---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-01T20:00:00Z"
title: "skills: CI on demand, Release Please everywhere, skills-upgrade with migrations; next: land the consumer upgrades, fallow 3.52, Environments"
summary: "main 04a15b5, v0.9.1 released, 0.10.0 pending in release PR #44. Rollout-8 done: ADR 0013 (ci-on-demand, Release Please everywhere with bump buttons), ADR 0014 (agent-neutral rules, MCP schema check), this repo's own workflows and tags, merge-safe-records changelog:null, skills-upgrade (npm run skills:upgrade, breaking-change stop, migrations recorded one file each). inquerito-casa and viabilidade adopted ci-on-demand and deployed every Worker. Open: skills#45, viabilidade#17, the inquerito-casa upgrade branch (waits for its #27), fallow 3.52 pin, GitHub Environments, substack-dumper's own adoption."
keywords: ["ci-on-demand", "release please", "bump buttons", "skills-upgrade", "migrations", "agent compatibility", "check-mcp-schemas", "fallow ignorePatterns", "smoke check", "deploy dashboard", "github environments"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs and node scripts/check-sources.mjs --all. Then section 3 in order."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "rollout-9 done: upgrades, Environments + first migration, fallow 3.52.0, check-sources fix; form-engine finding carried"
moved_to: "skills-rollout-10"
---

# Handoff: skills rollout, part 9 (2026-12-01)

Replaces `2026-12-01-skills-rollout-8-handoff.md` (closed in this PR). The
"how the operator works", repo table and gates from rollout-7 section 0 still
hold, with the changes in section 2 below.

## 0. Start

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all   # consumer locks clear as their upgrade PRs merge
npm run gates                          # plugin version, every script test, records check
```

Read `AGENTS.md` (Releases, Agent compatibility, Writing), ADR 0013 and 0014,
then this handoff.

## 1. What landed (all merged unless marked)

| PR | What |
|---|---|
| skills#32 | `ci-on-demand`: `ci-kind.mjs` classifies docs/code/infra/release, budgets `private`/`public`, `ci.yml` (labels `kind:*`, `needs-ci`, one `ci-result` check), `checks.yml` (verify, smoke on demand), pre-push hook, Claude Code hook as an extra. ADR 0013 |
| skills#33 | `release-versioning`: Release Please template with `bump` (patch/minor/major via `Release-As`), `next-version.mjs`, checks before deploy only when the release mode is `always` |
| skills#34 | `merge-safe-records`: `"changelog": null` for repos whose release tool writes the changelog |
| skills#36 | This repo's own workflows (budget `public`), Release Please instead of Changesets, squash-only merges with PR-title commits. v0.8.0 tagged by the workflow |
| skills#37 | ADR 0014 agent compatibility: rules enforced by scripts in git hooks and workflows; `scripts/check-mcp-schemas.mjs` (flags fallow's `symbol_impact`); CI-line warning for any author. v0.9.0 |
| skills#39, #40 | test runners exclude `.agents/**` and `.claude/**`; release `checks` job needs `!cancelled()` (a skipped `release-as` skipped it). v0.9.1 |
| skills#42 | (substack-dumper session) `uv.lock` as a TOML extra file; ce-compound with changelog off |
| skills#43 | `skills-upgrade`: `npm run skills:upgrade [version\|main\|check]`; follows `main`, a version pins; stops at breaking changes in installed skills until the target is named; runs `migrations/NNNN-*.mjs` once, recorded as `.agents/skills-migrations/<skill>/<NNNN-slug>`; `check-sources` compares release-pinned entries with the latest tag; `scripts/migrations.test.mjs` |
| inquerito-casa#23, #24 | ci-on-demand adopted, `deploy.yml` (verify on every PR and push, GitHub Pages) removed, release checks fix |
| viabilidade#16 | the same |
| deploys | the operator ticked every Worker: all five URLs answer HTTP 200 |

Cleanup done: merged branches (local and remote) in all three repos,
`gh-pages` in inquerito-casa, every worktree of this session except the two
in section 3.

## 2. Decisions to keep (operator, 2026-12-01)

- CI is wanted, but never by default in private repos, releases included:
  the `ci` label, Actions > Checks, or the repo's per-kind mode.
- Rules are enforced by tested scripts in git hooks and workflows; agent
  hooks and `AGENTS.md` are extras (ADR 0014).
- Release Please in every repo, public and private, with bump buttons.
- No GitHub Pages in private repos.
- Consumers follow skills `main` by default (`npm run skills:upgrade`); a
  version pins. No npm publishing.
- A breaking change to a skill ships a migration with its test.
- Deploy dashboards stay issues (tick boxes start workflows; Projects
  fields do not).

## 3. Next, in order

1. **Merge**: skills#44 (release 0.10.0; its `checks` job is the first real
   test of the #40 fix: `checks / verify` must run), skills#45 (fallow
   `ignorePatterns: [".agents/**"]`), viabilidade#17 (skills upgrade, smoke
   after deploy).
2. **inquerito-casa upgrade branch** `chore/skills-upgrade` (worktree
   `../inquerito-casa-up`, committed, NOT pushed): its pre-push gate fails
   on fallow findings in `.agents/` until the operator's inquerito-casa#27
   (adds `.agents/**` to `ignorePatterns`) merges. Then `git merge
   origin/main` in the worktree, push, open the PR (same body shape as
   viabilidade#17; four smoke URLs).
3. **GitHub Environments** in `deploy-on-release`: `environment:` per target
   on the deploy job with the live URL, so the repo page shows a Deployments
   panel. Needs the URL as a step output from `deploy-dashboard.mjs result`;
   template change plus test, then `npm run skills:upgrade` in both repos.
4. **fallow 3.52.0**: run `node scripts/check-mcp-schemas.mjs --mcp-json
   <repo>/.mcp.json` against 3.52 first (ADR 0014), then move the pin in
   `sources/sources.json` and the consumers.
5. **substack-dumper** (its own session; told on 2026-12-01): #137 Release
   Please and ci-on-demand, its pre-push branch, then `skills-upgrade`.
6. **mnq fallow** (its own session and rules).

## 4. Gotchas from this round

- `ci-kind.mjs branch` gives the `CI:` line; do not guess the kind (#37's
  body said release, the workflow said code).
- Check a PR is OPEN before pushing to its branch, and stop when it is not:
  a loop that printed MERGED and pushed anyway sent a commit to #37's dead
  branch (moved to #39).
- A job after an optional (often skipped) job needs `!cancelled()` in its
  `if`, or it is skipped too.
- Installed skills ship `node:test` files and are linked into
  `.claude/skills/`: exclude `.agents/**` and `.claude/**` from Vitest/Jest
  and `.agents/**` from fallow.
- `skills add <repo>#vX.Y.Z` records `ref` in the lock and `skills update`
  keeps it; without a ref, `update` moves to `main`. `-y` only skips the
  scope question.
- Ticking several dashboard boxes quickly cancels the older waiting runs;
  the one that runs deploys every tick.
