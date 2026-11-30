---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-30T11:30:00Z"
title: "skills: refresh the consumer locks, release the skills, then small follow-ups"
summary: "Every rollout PR is merged (skills#8-#10, mnq#20, agents-compatibility#3, viabilidade#9, inquerito-casa#8-#9). Left: 4 lock drifts from skills#9/#10, a skills release for 4 pending changesets, mnq main checkout refresh, per-machine OpenSpec 2.2.0, and small follow-ups."
keywords: ["rollout", "release-versioning", "openspec", "drift", "changesets"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs, then node scripts/check-sources.mjs --all: it prints 4 problems today; after section 2 items 1-2 it must print 0."
repository: "earcanjos-development/skills"
branch: "main"
---

# Handoff: skills rollout, part 4 (2026-11-30)

Replaces `2026-11-29-skills-rollout-3-handoff.md`.

## 1. Done

- Merged: skills#8 (OpenSpec pin, ADR 0007), skills#9 (release-versioning),
  skills#10 (rollout and run-reading notes), mnq#20 (OpenSpec 2.2.0, ADR 0095),
  agents-compatibility#3 (kit v8), viabilidade#9 and inquerito-casa#8-#9
  (Release Please, manifest mode, squash only).
- inquerito-casa releases work: v1.0.0 (2026-11-29), v1.0.1 (2026-11-30).
- viabilidade Actions permission is now `write` with
  `can_approve_pull_request_reviews: true`. No release yet: nothing
  user-facing has landed since the bootstrap.
- Worktrees `trading/mnq-wt/openspec-2` and
  `agents-compatibility-wt/kit-openspec-2` and their branches removed.

## 2. Next, in order

1. **Refresh the release-versioning lock** in inquerito-casa and viabilidade
   (pinned at `7502e30`, upstream changed in skills#10):
   `npm run skills:add -- earcanjos-development/skills --skill release-versioning --rename earcanjos-release-versioning`,
   or `npx skills update`, then one PR per repo (`chore:` title).
2. **Refresh human-commit and human-pr** in substack-dumper (pinned at
   `f947ebb`, upstream added the conventional-type sentence in skills#9). Its
   main checkout is on `refactor/substack-fetchers-on-get` with a worktree
   open: work in a new worktree. The sentence only applies where a repo uses
   Conventional Commits; substack-dumper does not, so the refresh is harmless.
3. `node scripts/check-sources.mjs --all` prints `0 problem(s)`.
4. **Release this repo:** 4 changesets are pending (`mwg-offline`,
   `openspec-pin`, `release-versioning`, `release-versioning-lessons`). Run
   `npm run version`, check `npm run check-plugin-version` and
   `claude plugin validate .`, then a release PR.
5. **mnq main checkout** is at `fc2646e`, behind `origin/main` (`17a1fec`,
   #20) and still has 10 `/opsx-*` files in `.claude/commands`. Run `git pull`,
   `npm ci`, `node .agents/scripts/link-adapters.ts`, then restart the agents
   so they load the `openspec-*` skills.

## 3. Per machine

- **Global CLI is 1.14.1.** Run `npm i -g @fission-ai/openspec@2.2.0`, or use
  `npx openspec` inside repos.
- **OpenSpec profile:** `~/.config/openspec/config.json` is a `custom` profile
  without the `update` workflow. Run `openspec config profile` to add it, or
  `openspec config profile core`.
- **mattpocock-skills plugin** is 1.3.1. Upstream tagged v1.3.2; retry
  `claude plugin update mattpocock-skills@claude-plugins-official`.

## 4. Open, smaller

- **First viabilidade release:** after the first `feat:` or `fix:` lands,
  check the release PR opens (Settings are now right). Expect no CI on it
  (`GITHUB_TOKEN`), see the skill's "Reading a run".
- **mnq `checks`/cli `test` fail in a worktree:** `js-exceptions.ts` resolves
  repos from `workspace.json` relative to `automation/trading/`. CI is fine.
  Small mnq fix: resolve from the git toplevel.
- **viabilidade `AGENTS.md`** is still mostly the fallow template (empty
  Project overview, Commands).
- **Kit `agents/cursor/STATUS.md`** still names `/opsx-*` as a past test
  result. Retest Cursor with the OpenSpec 2 skills.
- **substack-dumper** stays without Release Please on purpose: its
  `CHANGELOG.md` is hand-written history with a no-tags rule.
