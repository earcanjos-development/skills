---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-29T20:45:00Z"
title: "skills: merge the OpenSpec 2 PRs, then follow-ups"
summary: "OpenSpec 2.2.0 and the intent-driven schema v2.0.0 are pinned here (ADR 0007) and checked by check-sources --all. Left: merge this repo's PR, mnq#20 (via mnq pr) and agents-compatibility#3; then per-machine and follow-up items."
keywords: ["openspec", "schema", "pin", "drift", "rollout"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs, then node scripts/check-sources.mjs --all: after the three merges it must print 0 problem(s)."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "SUPERSEDED 2026-11-30 by skills-rollout-4"
moved_to: "ADR 0007; skills#8-#10; mnq#20; agents-compatibility#3"
---

> **Status: SUPERSEDED 2026-11-30 by `2026-11-30-skills-rollout-4-handoff.md`.** All three OpenSpec 2 PRs merged; worktrees removed.

# Handoff: skills rollout, part 3 (2026-11-29)

Replaces `2026-11-29-skills-rollout-2-handoff.md`.

## 1. Done

- Merged: skills#7, viabilidade#8 (a fresh clone with `npm run skills:restore`
  brings back the guides and leaves no diff), inquerito-casa#5,
  agents-compatibility#2. `check-sources --all`: 0 problems before this change.
- Rollout worktrees removed.
- OpenSpec 2 decided: pin + schema here (ADR 0007). `/opsx-*` dropped: they
  were plain OpenSpec 1.14.0 output (a 1.14.1 regeneration changed only version
  text). Bulk apply is now `idd-openspec-bulk-apply-change` from the lock.

## 2. Next, in order

1. Merge this repo's OpenSpec pin PR.
2. Merge **mnq-lab/mnq#20** with `npm run mnq -- pr` (mnq's rule). CI is green.
3. Merge **mnq-lab/agents-compatibility#3** (kit v8).
4. `node scripts/check-sources.mjs --all` prints `0 problem(s)`. Before the
   merges it prints exactly the 3 drifts these PRs fix.
5. In the mnq main checkout: `git pull`, `npm ci`,
   `node .agents/scripts/link-adapters.ts`, then restart the agents so they
   load the `openspec-*` skills.

## 3. Open, smaller

- **Per machine:** `openspec update` says the custom profile in
  `~/.config/openspec` lacks the `update` workflow. Run
  `openspec config profile` to add it, or `openspec config profile core`.
- **Global CLI:** the global `openspec` is 1.14.1
  (`~/.nvm/.../@fission-ai/openspec`). Use `npx openspec` in repos, or
  `npm i -g @fission-ai/openspec@2.2.0`.
- **mattpocock-skills plugin** is still 1.3.1 (the marketplace lacks 1.3.2).
  Retry `claude plugin update mattpocock-skills@claude-plugins-official`.
- **mnq `checks`/cli `test` fail in a worktree:** `js-exceptions.ts` resolves
  repos from `workspace.json` relative to `automation/trading/`. CI is fine.
  Worth a small mnq fix: resolve from the git toplevel.
- **viabilidade `AGENTS.md`** is still mostly the fallow template (empty
  Project overview, Commands).
- The kit's `agents/cursor/STATUS.md` still names `/opsx-*` as a past test
  result. Retest Cursor with the OpenSpec 2 skills.
