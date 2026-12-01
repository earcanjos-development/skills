---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-29T17:00:00Z"
title: "skills: finish the rollout to our repos (merges, plugins, viabilidade, OpenSpec 2, kit move)"
summary: "Skills 0.3.0 is out: opt-in buckets, sources/, consumers.json and check-sources --all. Left: merge mnq#19 and agents-compatibility#1; update 3 plugins; decide viabilidade's edited mwg skill; OpenSpec 2 in mnq; kit move."
keywords: ["rollout", "consumers", "check-sources", "viabilidade", "modern-web-guidance", "openspec", "plugins", "kit"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs and node scripts/check-sources.mjs --all, then take section 2 top to bottom."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "SUPERSEDED 2026-11-29 by skills-rollout-2"
moved_to: "ADRs 0005, 0006; viabilidade#3, #8; inquerito-casa#5; agents-compatibility#2"
---

> **Status: SUPERSEDED 2026-11-29 by `2026-11-29-skills-rollout-2-handoff.md`.** Items 1-5, 7 and 8 done or in open PRs; item 6 (OpenSpec 2 in mnq) carried over.

# Handoff: skills rollout, part 1 (2026-11-29)

Replaces `2026-11-27-typescript-stacks-1-handoff.md`: its open decisions are
section 2 items 6 and 7 here.

## 1. State

- This repo: version 0.3.0 (#1-#5 merged). ADRs 0003 (the shared-methods skill
  states the rule only) and 0004 (always-on and opt-in buckets, `sources/`,
  tool-generated skills, extend never edit).
- `sources/consumers.json` lists our repos with a lock.
  `node scripts/check-sources.mjs --all` reads each lock from GitHub and compares
  each skill folder's git tree at the pin with upstream HEAD. `--used-by <skill>`
  lists the repos that pin a skill.
- `node scripts/resume.mjs` prints open, unindexed and closed handoffs, open PRs
  and the last merges (AGENTS.md, "Session start").
- Merged elsewhere: substack-dumper #88 (owns its shared-methods script), #89
  (closed two old handoffs); inquerito-casa #1 (skills from the lock), #2 (its
  `package.json` repaired after a bad merge, commit `0df2010`).

## 2. Next, in order

1. **Merge (operator):** mnq-lab/mnq#19, mnq-lab/agents-compatibility#1,
   (substack-dumper#93 merged 2026-11-29). Both clean. Then
   `node scripts/check-sources.mjs --all` should report only item 3.
2. **Remove worktrees (operator)** after those merges:
   ```
   git -C /home/earcanjos3/joao/earcanjos/automation/substack-dumper worktree remove ../substack-dumper-wt/bump-earcanjos-skills   
   git -C /home/earcanjos3/joao/earcanjos/automation/inquerito-casa worktree remove ../inquerito-casa-wt/skills-from-earcanjos
   git -C /home/earcanjos3/joao/earcanjos/automation/inquerito-casa worktree prune
   git -C /home/earcanjos3/joao/earcanjos/automation/trading/mnq worktree remove ../mnq-wt/skills-from-upstream
   git -C /home/earcanjos3/joao/earcanjos/automation/agents-compatibility worktree remove ../agents-compatibility-wt/kit-skills-from-lock
   ```
3. **viabilidade `modern-web-guidance` (decision first).** Its lock has no prefix
   (`mwg-` expected). The committed copy is not upstream: commit `743d4db` added
   offline retrieval, `index.json` and `validate.py`, and dropped the
   `--skill-version` token. Reinstalling as `mwg-modern-web-guidance` erases
   those (tried 2026-11-29, stopped). Options: (a) move our additions into an
   opt-in skill here (`web-pwa/` or a new bucket, e.g. `mwg-offline-guides`)
   and install upstream clean, as ADR 0004 says; (b) keep the edited copy and
   record the exception in an ADR. Recommended: (a). Also add `skills` 1.9.1,
   `config.skillPrefixes` and the `skills:*` scripts, as inquerito-casa has.
   viabilidade's main checkout has uncommitted work: use a worktree.
4. **viabilidade fallow skills:** written by fallow 3.48.0; latest 3.51.0. Bump
   the `fallow` devDependency, rerun `fallow agent` (it also rewrites
   `.claude/hooks/fallow-gate.sh` and `.claude/settings.json`: review the diff).
5. **Plugins on the operator's machine** (`/plugin`): mattpocock 1.3.1 to 1.3.2,
   compound-engineering 3.37.1 to 3.39.0, modern-web-guidance 1.0.0 to 1.0.2.
6. **OpenSpec 1.14.1 to 2.x in mnq** (a mnq session, its own PR): read the 2.0
   release notes, bump `@fission-ai/openspec`, run `openspec update`, check
   that `openspec/config.yaml` rules and the `intent-driven` schema still
   validate (`openspec validate --all --strict`). The `openspec-*` skills are
   regenerated; never edit them.
7. **Kit move and order** (old TS handoff decision 6): move
   `automation/agents-compatibility` into this repo as `kit/`, or keep it
   separate and install it like a source. Grill first.
8. **Local project skills** (old TS handoff decision 5): answered by ADR 0004
   for inquerito-casa and mnq. Left: write it into the kit README for new repos.

## 3. Rules that held this session

- Every repo change in a worktree when the main checkout has someone's work.
- Before reinstalling a skill from upstream, diff the committed copy against
  upstream at the same commit: local edits are lost otherwise (viabilidade).
- After a merge that touches `package.json`, run a duplicate-key and
  valid-JSON check (`object_pairs_hook`), not just `git diff`.

## 4. Index

This handoff goes under "Current" in `README.md`; the TypeScript one moves to the
closed table.
