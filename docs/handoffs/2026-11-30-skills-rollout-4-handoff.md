---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-30T11:30:00Z"
title: "skills: merge the lock refreshes, fallow-baseline and release 0.4.0; then fallow in more repos"
summary: "Every rollout PR is merged. Open: lock refreshes (inquerito-casa#12, viabilidade#10, substack-dumper#106), fallow-baseline (skills#13, ADR 0008) and its viabilidade PR (#11), release 0.4.0 (skills#12, rerun after #13). Next: fallow in inquerito-casa, mnq, form-engine."
keywords: ["rollout", "release-versioning", "openspec", "drift", "changesets"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs; check the PRs in section 2 merged; node scripts/check-sources.mjs --all must print 0 problem(s)."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "SUPERSEDED 2026-11-30 by skills-rollout-5"
moved_to: "ADR 0008; skills#11-#13; viabilidade#10-#11; inquerito-casa#12; substack-dumper#106"
---

> **Status: SUPERSEDED 2026-11-30 by `2026-11-30-skills-rollout-5-handoff.md`.** Every PR it names is merged; check-sources --all at 0 problems.

# Handoff: skills rollout, part 4 (2026-11-30)

Replaces `2026-11-29-skills-rollout-3-handoff.md`.

## 1. Done

- Merged: skills#8 (OpenSpec pin, ADR 0007), skills#9 (release-versioning),
  skills#10 (rollout and run-reading notes), mnq#20 (OpenSpec 2.2.0, ADR 0095),
  agents-compatibility#3 (kit v8), viabilidade#9 and inquerito-casa#8-#9
  (Release Please, manifest mode, squash only).
- inquerito-casa releases work: v1.0.0 (2026-11-29), v1.0.1 (2026-11-30).
- viabilidade Actions permission is `write` with
  `can_approve_pull_request_reviews: true`.
- mnq main checkout at `17a1fec` (#20): `npm ci`, `link-adapters` run
  (22 skills, 12 `openspec-*`, no `/opsx-*` left). Restart the agents there.
- Per machine (operator, 2026-11-30): global `openspec` 2.2.0, profile
  fixed. The mattpocock-skills plugin still reports 1.3.1 as latest: the
  marketplace has not picked up upstream v1.3.2. Retry later.
- fallow survey with 3.51, no config, 2026-11-30 (ADR 0008):
  - inquerito-casa: 55 dead-code findings, 2.1% duplication
  - mnq: 108 findings, 2.8% duplication
  - form-engine: 3 findings, 0% duplication
  - viabilidade: 0 findings, 2.0% duplication

## 2. Open PRs, merge in this order

1. Lock refreshes: inquerito-casa#12, viabilidade#10 (release-versioning),
   substack-dumper#106 (human-commit, human-pr, plus the `skills:add` fix).
   All `chore:`, so no release.
2. **skills#13** `fallow-baseline`: fallow pinned at 3.51.0, the AGENTS.md
   template, and `check-sources` checking every pinned tool (ADR 0008).
3. **viabilidade#11**: AGENTS.md from the template, fallow pinned at exactly
   3.51.0, `earcanjos-fallow-baseline` in the lock. Merge after skills#13.
4. **skills#12** release 0.4.0: after #13 merges, rebase it, rerun
   `GITHUB_TOKEN=$(gh auth token) npm run version` so the fallow-baseline
   changeset is included, and fix the generator's cross-repo links
   (mnq-lab/mnq#20, mnq-lab/agents-compatibility#3) by hand again.
5. skills#11 (this handoff).
6. `node scripts/check-sources.mjs --all` prints `0 problem(s)`.
7. Remove the worktrees: `inquerito-casa-wt/skills-refresh`,
   `moura-imobiliario/viabilidade-wt/skills-refresh` and `fallow-baseline`,
   `substack-dumper-wt/refresh-human-skills`.

## 3. Next: fallow in more TypeScript repos

One PR per repo, following `earcanjos-fallow-baseline`. Adding fallow
doesn't require fixing the existing findings: the audit gate blocks only new
ones. Each PR lists its counts. Each PR adds a `fallow` entry to that repo's
`consumers.json` line here.

- **inquerito-casa:** `npm i -D --save-exact fallow@3.51.0`, then
  `.fallowrc.json` with its entry points. Its AGENTS.md is hand-written: add
  only the missing template sections, then run `fallow agent install`.
  Expect fewer than 55 findings once the entry points are named.
- **mnq:** the same steps through mnq's own rules (ADR via its `adr.ts`,
  merge with `npm run mnq -- pr`). It is a workspace monorepo: use
  `--workspace` and check whether its own JS checks (`js-exceptions.ts`)
  overlap with fallow before adding a gate. 26 of its 108 findings are
  unused files, likely entry points fallow cannot see.
- **form-engine:** no `skills-lock.json` and no AGENTS.md rules yet. Give it
  a lock first (and a `consumers.json` line), then fallow. 3 unused
  dependencies to look at.

## 4. Open, smaller

- **First viabilidade release:** after the first `feat:` or `fix:` lands,
  check the release PR opens. Expect no CI on it (`GITHUB_TOKEN`), see
  release-versioning's "Reading a run".
- **mnq `checks`/cli `test` fail in a worktree:** `js-exceptions.ts` resolves
  repos from `workspace.json` relative to `automation/trading/`. CI is fine.
  Small mnq fix: resolve from the git toplevel.
- **Kit `agents/cursor/STATUS.md`** still names `/opsx-*` as a past test
  result. Retest Cursor with the OpenSpec 2 skills.
- **substack-dumper** stays without Release Please on purpose (hand-written
  CHANGELOG, no tags). It pins `skills` 1.9.0, the others 1.9.1.
- **viabilidade main checkout** has an untracked
  `.agents/skills/modern-web-guidance/` (not ours, left alone) and a
  `node_modules` with fallow 3.48.0. Run `npm ci` there after #11 merges.
