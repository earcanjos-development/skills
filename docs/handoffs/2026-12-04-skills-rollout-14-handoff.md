---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-04T21:45:00Z"
title: "skills: rollout-13 closed; four PRs to merge (fallow 3.53.0 and OpenSpec 2.3.0 pins, install-script approvals, form-engine release-config test); then index refresh, mnq OpenSpec, worktree cleanup"
summary: "skills main 31a5c9b, v0.13.0. Open PRs: skills#69 (pin fallow 3.53.0, OpenSpec 2.3.0), form-engine#22 (release-config test), inquerito-casa#50 and viabilidade#22 (fallow 3.53.0, allowScripts). form-pwa 0.2.1 on npm, all repos on skills 0.13.0, main ruleset + RELEASE_TOKEN set, viabilidade v1.1.0 deployed. Left: merges, records collect PR, mnq OpenSpec 2.3.0 (its own session), stale worktrees."
keywords: ["fallow 3.53.0", "OpenSpec 2.3.0", "allowScripts", "install-scripts", "esbuild", "workerd", "release-config test", "form-engine", "npm mfa", "records collect", "worktree cleanup"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Section 0, then section 3 in order. Items marked OPERATOR need the operator."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "all four PRs merged (skills#69, form-engine#22, inquerito-casa#50, viabilidade#22); index refresh landed as #72; security-audit work carried here"
moved_to: "2026-12-09-security-audit-handoff.md"
---

# Handoff: skills rollout, part 14 (2026-12-04, evening)

Replaces `2026-12-02-skills-rollout-13-handoff.md` (closed in this PR). The
repo table, the operator's way of working and the decisions in force are in
rollout-13 sections 0 and 1 and still hold; this handoff lists only what
changed and what is left.

## 0. Start here

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all
npm run gates
```

## 1. Done since rollout-13

| Item | Where |
|---|---|
| form-pwa 0.2.1 on npm (first publish by hand, then npm-trust) | npm, all 8 `@earcanjos/*` at 0.2.1 |
| release-versioning and ci-on-demand at skills 0.13.0 in every consumer | form-engine#19, #21; inquerito-casa#49; viabilidade#19, #21 |
| ci-on-demand tiers for private repos, `ci-setup` script | skills#67, v0.13.0 |
| recipes: protect main, npm publishing, new repo | skills#65, v0.12.1 |
| main ruleset + `RELEASE_TOKEN` (public repos) | tested 2026-12-03 |
| viabilidade's first release | v1.1.0, all deploy jobs green |
| form-engine: fallow 3.53.0, `allowScripts` (esbuild yes, core-js no) | form-engine#21 |
| npm "require 2FA, disallow tokens" on the 8 packages | OPERATOR reports done 2026-12-04; npm has no command that reads it back |

## 2. Open PRs (2026-12-04 ~21:45 UTC)

| PR | What | Checked |
|---|---|---|
| skills#69 | `fix:` pin fallow 3.53.0 and OpenSpec 2.3.0 | gates green; check-mcp-schemas: 1 not portable (`symbol_impact`, same as 3.52.0) |
| form-engine#22 | `test:` every package in release-please config, linked-versions, manifest and publish loop, in dependency order | `npm run ci` green; fails on a moved loop entry and a missing linked-versions entry |
| inquerito-casa#50 | `chore:` fallow 3.53.0; allow esbuild, workerd; deny core-js | `fallow:check` green |
| viabilidade#22 | `chore:` fallow 3.53.0; allow esbuild, workerd | `fallow:check` green |

## 3. Next, in order

1. **Merge** the four PRs (OPERATOR). Private repos: add the `ci` label
   first if a run is wanted. After skills#69, `check-sources --all` should
   print only mnq's OpenSpec drift once #50 and #22 are in.
2. **Index refresh**: `npm run records -- collect --write` in its own
   `chore:` PR, after this handoff merges.
3. **mnq OpenSpec 2.3.0**: in an mnq session (read `trading/mnq/AGENTS.md`
   and run its `resume.ts` first):
   `npm i -D -E @fission-ai/openspec@2.3.0 && npx openspec update`.
   Release notes: opt-in lifecycle actions in `openspec/config.yaml`;
   `openspec update` no longer touches global skills.
4. **Worktree cleanup** (OPERATOR or agent, after the merges). Empty or
   merged: `form-engine-scripts`, `inquerito-casa-scripts`,
   `viabilidade-scripts` (branch `chore/approve-install-scripts`, no
   commits), `inquerito-casa-ci` (#49 merged), `inquerito-casa-chores`,
   `viabilidade-chores`, `form-engine-release-test`, and in this repo
   `.claude/worktrees/pins-fallow-openspec`. For each:
   `git -C <repo> worktree remove <path>`, then delete the branch.
5. **viabilidade checkout**: the main checkout has uncommitted edits under
   `.agents/skills/earcanjos-ci-on-demand/`. If `git diff` matches what #21
   merged, `git restore .agents`.

## 4. Future ideas (carried, not scheduled)

- `npm-trust.mjs --mfa`, so "disallow tokens" is set and checked with the trust.
- `check-sources` reports packages in `npm-packages.json` whose latest
  release tag is ahead of npm (would have caught form-pwa).
- A `release-versioning` template for the npm publish job once a second
  repo publishes to npm; form-engine's `test/release-config.test.ts` could
  ship with it.
- broadsheet: decide whether it becomes a skills consumer.

## 5. Gotchas (new)

- `npm install-scripts approve` pins the version (`"workerd@1.20261127.1":
  true`). workerd releases often, so each bump warns again until re-approved.
  An unversioned `"workerd": true` would stop that at the cost of approving
  future versions unseen.
- `npm install-scripts` is unaware of workspaces: run it at the repo root.
- fallow's MCP `symbol_impact` still has a top-level `oneOf` in 3.53.0;
  the opencode workaround in fallow-baseline section 3b stays.
- The rollout-13 gotchas still apply.
