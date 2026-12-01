---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-29T19:00:00Z"
title: "skills: merge the rollout PRs, then OpenSpec 2 in mnq"
summary: "Rollout-1 items done: mwg decided (ADR 0005, new modern-web-guidance-offline), kit stays separate (ADR 0006), fallow 3.51 merged in viabilidade, plugins updated. Left: merge skills#7 then viabilidade#8, inquerito-casa#5, agents-compatibility#2; OpenSpec 2 in mnq."
keywords: ["rollout", "modern-web-guidance", "openspec", "opsx", "kit", "skills:add"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs; check the four PRs in section 2 merged; then node scripts/check-sources.mjs --all should print no problem."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "SUPERSEDED 2026-11-29 by skills-rollout-3"
moved_to: "ADR 0007; mnq ADR 0095; kit v8"
---

> **Status: SUPERSEDED 2026-11-29 by `2026-11-29-skills-rollout-3-handoff.md`.** Merges done; OpenSpec 2 decided (ADR 0007) and in PRs.

# Handoff: skills rollout, part 2 (2026-11-29)

Replaces `2026-11-29-skills-rollout-1-handoff.md`.

## 1. Done

- Merged: mnq-lab/mnq#19, mnq-lab/agents-compatibility#1, skills#6,
  viabilidade#3 (fallow 3.51.0: skills are now pointers into
  `node_modules/fallow/skills`, new gate hook, MCP through `npx --no`).
- Worktrees from rollout-1 removed (substack-dumper, inquerito-casa, mnq, kit).
- Plugins: compound-engineering 3.39.0, modern-web-guidance 1.0.2.
  mattpocock-skills stays 1.3.1: the official marketplace has no 1.3.2 yet
  (upstream tag v1.3.2 exists). Retry `claude plugin update
  mattpocock-skills@claude-plugins-official` later.
- Decided: ADR 0005 (viabilidade's mwg edits become
  `web-pwa/modern-web-guidance-offline`; `index.json` and `validate.py`
  dropped) and ADR 0006 (the kit stays a separate repo; no hand-kept local
  skills in any repo). Rollout-1 item 8 is the kit README section in
  agents-compatibility#2.

## 2. Next, in order

1. **Merge skills#7 with a merge commit** (not squash). viabilidade's lock pins
   `earcanjos-modern-web-guidance-offline` at its commit `0abf19e` with no
   `ref`, so the commit must be on main.
2. **Merge viabilidade#8** (mwg unedited as `mwg-`, our offline skill, skills
   scripts). Then in viabilidade: `npm run skills:restore` and check
   `.agents/skills/mwg-modern-web-guidance/guides/` comes back.
3. **Merge inquerito-casa#5** (the `skills:add` fix) and
   **agents-compatibility#2** (README: skills in a new repo).
4. `node scripts/check-sources.mjs --all` should report no problem.
5. **OpenSpec 1.14.1 to 2.x in mnq** (an mnq session: its rules 11-12 and an
   ADR). Dry run of `openspec@2.2.0 update` on 2026-11-29: 34 files. It
   updates the `openspec-*` skills, adds an `openspec` router skill and
   `.agents/skills/.openspec-target`, links `.claude/skills/openspec`, edits
   `~/.config/openspec/config.json`, and **deletes the
   `.cursor/commands/opsx-*` and `.opencode/commands/opsx-*` adapter links**
   to mnq's own `.agents/commands/opsx-*.md`. 2.0 removes the `/opsx:*`
   commands in favour of skills. Decide first: (a) drop our `opsx-*`
   commands and point `AGENTS.md` at the `openspec-*` skills, or (b) keep them
   as our commands and rerun `link-adapters.ts` after every update. Leaning
   (a): fewer things to keep in sync, same workflows. The kit's `0-CURRENT`
   needs the same change in its own PR.

## 3. Rules that held this session

- `npm run skills:add -- <source>` fails when the script ends in
  `--agent $list`: the variadic list eats the source. Use
  `sh -c 'skills add "$@" --agent $list' skills-add` (a shell function trips
  fallow's unlisted-binary check).
- `skills add` cannot take a branch with a `/` in a tree URL. To install from
  an unmerged branch, push it under a slash-free name, install, drop the
  `ref` the lock records, then delete that branch.
- A `--rename` rewrites the skill's `name:` line, so find an installed
  upstream skill by folder name, not by `name:`.
