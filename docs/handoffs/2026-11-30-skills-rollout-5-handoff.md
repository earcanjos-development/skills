---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-30T13:10:00Z"
title: "skills: release 0.5.0, land the human-pr edits, then fallow in inquerito-casa, mnq, form-engine"
summary: "Rollout 1-4 are merged and check-sources --all prints 0 problems. Left: the uncommitted human-pr/human-commit edits in the main checkout, release 0.5.0 (fallow-baseline missed 0.4.0), and fallow adoption in inquerito-casa, mnq and form-engine per fallow-baseline (ADR 0008)."
keywords: ["fallow", "fallow-baseline", "release", "human-pr", "rollout"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs and git status. Do section 2 in order. node scripts/check-sources.mjs --all must stay at 0 problem(s) after every merge."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "SUPERSEDED 2026-11-30 by skills-rollout-6"
moved_to: "ADRs 0009, 0010; skills#15-#22; inquerito-casa#14, #17, #18; form-engine#1, #2; viabilidade#12, #13"
---

> **Status: SUPERSEDED 2026-11-30 by `2026-11-30-skills-rollout-6-handoff.md`.** Steps 1-4 and 6 done (skills#15-#22, inquerito-casa#14/#17/#18, form-engine#1/#2, viabilidade#12/#13); step 5 (mnq) carried over.

# Handoff: skills rollout, part 5 (2026-11-30)

Replaces `2026-11-30-skills-rollout-4-handoff.md`. Self-contained: no earlier
handoff is needed to continue.

## 1. Where things stand

- **skills repo**, main at `662546e`, version 0.4.0. No git tags.
  - always-on skills: `human-commit`, `human-pr`, `release-versioning`,
    `fallow-baseline`, `refactor-update-shared-methods`, `override-warning`,
    `docs-hygiene`.
  - Pinned tools in `sources/sources.json`: OpenSpec 2.2.0 and the
    intent-driven schema v2.0.0 (ADR 0007), fallow 3.51.0 (ADR 0008).
  - `check-sources.mjs --all` checks every consumer's skills lock, and its
    pinned tools under the consumer entry keyed by source id (`openspec`,
    `fallow`). On 2026-11-30 it printed **0 problem(s)**.
- **Consumers** (`sources/consumers.json`):

  | Repo | Skills from here | Tools pinned | Release |
  |---|---|---|---|
  | viabilidade | release-versioning, fallow-baseline, mwg-offline | fallow 3.51.0 | Release Please, squash only; no release yet (only `chore:` since bootstrap) |
  | inquerito-casa | release-versioning | none | Release Please, squash only; v1.0.1 |
  | substack-dumper | human-commit, human-pr | none | none by design (hand-written CHANGELOG, no tags) |
  | mnq-lab/mnq | idd bulk apply | OpenSpec 2.2.0 + schema | its own rules |
  | mnq-lab/agents-compatibility | kit v8 | schema | none |

- viabilidade's `AGENTS.md` now follows the fallow-baseline template (its
  PR #11). That is the reference for the next repos.
- All rollout worktrees and merged branches (local and remote) are removed.
  viabilidade's main checkout is pulled, and `npm ci` ran (fallow 3.51.0).

## 2. Next, in order

1. **Uncommitted edits in the skills main checkout.** They are not from this
   rollout: `skills/engineering/human-pr/SKILL.md`,
   `skills/engineering/human-commit/SKILL.md`,
   `docs/engineering/human-pr.md` and
   `.changeset/human-pr-push-and-rest.md` (patch: show the body in the draft,
   push only after approval, REST fallback for `gh pr create`; from
   substack-dumper). An empty local branch `feat/human-pr-push-and-rest`
   exists. Ask the operator whose they are, then commit them on that branch
   and open a PR. Do not mix other work into it.
2. **Release 0.5.0.** skills#12 (0.4.0) merged before skills#13, so the
   `fallow-baseline` changeset is still pending, plus the human-pr one from
   step 1. After step 1 merges, follow these steps:
   - On a `release/next` branch, run
     `GITHUB_TOKEN=$(gh auth token) npm run version`.
   - Fix any cross-repo `#N` the generator links to this repo.
   - Run `npm run check-plugin-version` and `claude plugin validate .`.
   - Open the PR.
3. **Refresh consumers after 0.5.0.** viabilidade pins fallow-baseline at
   `0103b10`, which is still current, so only a later change needs a refresh.
   substack-dumper needs the human-pr and human-commit refresh from step 1.
   `check-sources --all` names every repo that needs a refresh.
4. **fallow in inquerito-casa** (one `chore:` PR, squash, Release Please
   repo). Follow `earcanjos-fallow-baseline`:
   - `npm i -D --save-exact fallow@3.51.0`.
   - `.fallowrc.json` with `$schema` and the real entry points. Without a
     config it reports 55 dead-code findings and 2.1% duplication. Name the
     entries first, then count again.
   - AGENTS.md is hand-written: add only the template sections it lacks,
     with the same headings, then run `fallow agent install`. Check it
     appends only the marked block, and that a rerun leaves `git status`
     clean.
   - `vitest` must exclude `.agents/**` (those are `node --test` files).
   - Install `earcanjos-fallow-baseline` from the lock
     (`npm run skills:add -- earcanjos-development/skills --skill fallow-baseline --rename earcanjos-fallow-baseline -y`).
   - In the skills repo, add `"fallow": {"package": "package.json"}` to its
     line in `sources/consumers.json`, in a PR of its own.
   - PR body: the findings counts. Do not fix old findings in the same PR.
     Its CI (`verify`) runs on PRs, so consider the changed-code gate from
     upstream `references/ci-gate.md`.
5. **fallow in mnq** (mnq rules: ADR via
   `node packages/cli/scripts/adr.ts new`, merge with `npm run mnq -- pr`,
   handouts in `specs/handouts/`). Run its session start first
   (`node .agents/scripts/resume.ts`).
   - A workspace monorepo (`packages/cli`, `contracts`, `data-layer`,
     `fetch`, `maintenance-ui`). Without a config: 108 findings (26 unused
     files, likely entries fallow cannot see), 2.8% duplication.
   - Check its own JS checks (`js-exceptions.ts`) for overlap with fallow
     before adding a gate.
   - It does not run checks from a worktree (`js-exceptions.ts` resolves
     repos relative to `automation/trading/`), so rely on CI, or fix that
     first: resolve from the git toplevel.
6. **fallow in form-engine.** It has no `skills-lock.json` and no consumer
   entry. Give it a lock first (the `skills:*` scripts and `config` as in
   viabilidade's `package.json`, plus a `consumers.json` line), then fallow.
   It has 3 unused dependencies and no duplication.

## 3. Open, smaller

- **First viabilidade release:** after the first `feat:` or `fix:` merges,
  check that the release PR opens. Expect no CI on it (`GITHUB_TOKEN`). See
  release-versioning, "Reading a run".
- **mattpocock-skills plugin** reports 1.3.1 as latest. Upstream tagged
  v1.3.2, but the marketplace has not picked it up. Retry
  `claude plugin update mattpocock-skills@claude-plugins-official` later.
- **Restart the agents in mnq** so they load the `openspec-*` skills, if not
  done yet.
- **Kit `agents/cursor/STATUS.md`** still names `/opsx-*` as a past test
  result. Retest Cursor with the OpenSpec 2 skills.
- **substack-dumper** pins the `skills` CLI at 1.9.0, the others at 1.9.1.
  Align it the next time its lock changes.
- **viabilidade main checkout** has an untracked
  `.agents/skills/modern-web-guidance/` that is not ours. Left alone.
- **Stale remote branches** that are not from this rollout (operator or
  older work) remain in inquerito-casa, viabilidade and substack-dumper.
  Not touched.

## 4. Gotchas learned

- `gh pr merge` and repo-settings PUTs are blocked for the agent: the
  operator merges and changes settings.
- `gh pr edit` fails (Projects classic GraphQL). Use
  `gh api -X PATCH repos/{o}/{r}/pulls/N -F body=@file`.
- skills CLI 1.9.1: a tree URL with a slash in the branch fails. Push a
  temporary branch without a slash, install, drop `ref` from the lock, then
  delete the temporary branch. The commit stays reachable because this repo
  merges with merge commits.
- `npm run version` needs `GITHUB_TOKEN` (changelog-github).
- Commits in this repo carry no tool trailer. substack-dumper wants the
  `Co-Authored-By` trailer.
