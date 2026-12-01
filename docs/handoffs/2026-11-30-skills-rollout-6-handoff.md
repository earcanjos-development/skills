---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-30T17:30:00Z"
title: "skills: merge form-engine CI and README, then fallow in mnq and substack-dumper's trailer rule"
summary: "Rollout 5 is done: 0.6.0 released (co-auth-ai, fallow-baseline, web-pwa skills referencing form-engine and modern-web-guidance), fallow in inquerito-casa and form-engine, CI gates in viabilidade. Open: form-engine#3 (README) and #4 (CI), fallow in mnq, substack-dumper's AGENTS.md trailer rule, smaller items."
keywords: ["rollout", "fallow", "form-engine", "co-auth-ai", "modern-web-guidance"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs. Check form-engine#3 and #4. node scripts/check-sources.mjs --all must stay at 0 problem(s) after every merge."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "SUPERSEDED 2026-12-01 by skills-rollout-7"
moved_to: "ADRs 0011, 0012; skills#23-#26; form-engine#3-#5; inquerito-casa#19, #20; viabilidade#14"
---

> **Status: SUPERSEDED 2026-12-01 by `2026-12-01-skills-rollout-7-handoff.md`.** Step 1 done (form-engine#3, #4); steps 2-3 (substack-dumper trailer rule, mnq fallow) carried over.

# Handoff: skills rollout, part 6 (2026-11-30)

Replaces `2026-11-30-skills-rollout-5-handoff.md`. Self-contained: no earlier
handoff is needed to continue.

## 1. Where things stand

- **skills repo**, version 0.6.0 (skills#22). No git tags.
  - always-on: `human-commit`, `human-pr`, `release-versioning`,
    `fallow-baseline`, `refactor-update-shared-methods`, `override-warning`,
    `docs-hygiene`; user-invoked: `co-auth-ai` (ADR 0009).
  - Commits and PRs credit no agent by default. `co-auth-ai` adds a
    `Co-Authored-By` trailer or PR line only when the operator picks it for
    that commit or PR. Claude Code's attribution reminder is a standing
    conflict in `override-warning`.
  - web-pwa skills end with **In code** (package and subpath only; form-engine's
    `llms.txt` and package READMEs list the functions) and **Web platform
    guidance** (install commands for GoogleChrome's `modern-web-guidance`,
    unedited, plus `modern-web-guidance-offline`). ADR 0010.
  - Pinned tools in `sources/sources.json`: OpenSpec 2.2.0 and the
    intent-driven schema v2.0.0 (ADR 0007), fallow 3.51.0 (ADR 0008).
  - `check-sources.mjs --all` printed **0 problem(s)** on 2026-11-30 after
    every PR below merged.
- **Consumers** (`sources/consumers.json`):

  | Repo | Skills from here | Tools pinned | CI on PRs |
  |---|---|---|---|
  | viabilidade | release-versioning, fallow-baseline, modern-web-guidance-offline (+ mwg upstream) | fallow 3.51.0 | `verify.yml` (tsc, build, fallow audit), PR title |
  | inquerito-casa | release-versioning, docs-hygiene, fallow-baseline, 7 web-pwa, modern-web-guidance-offline (+ mwg) | fallow 3.51.0 | `deploy.yml` verify (6 gates + fallow audit), PR title |
  | form-engine | fallow-baseline, 6 web-pwa (no crdt-file-handoff), modern-web-guidance-offline (+ mwg) | fallow 3.51.0 | none until form-engine#4 |
  | substack-dumper | human-commit, human-pr, override-warning, co-auth-ai, refactor-update-shared-methods | none | its own |
  | mnq-lab/mnq | idd bulk apply | OpenSpec 2.2.0 + schema | its own |
  | mnq-lab/agents-compatibility | kit v8 | schema | none |

- form-engine publishes `@earcanjos/form-*` 0.1.1 (7 packages, `v*` tag runs
  `publish.yml`). inquerito-casa imports them from npm.

## 2. Next, in order

1. **Merge form-engine#3 and #4** (independent).
   - #3 rewrites `packages/README.md`, which still described inquerito-casa's
     old `@psa/*` layout.
   - #4 adds `verify.yml`: typecheck, build, tests, fallow audit on PRs.
     Check its first run is green.
2. **substack-dumper's trailer rule.** Its `AGENTS.md` line 244 still says
   "The `Co-Authored-By` commit trailer is wanted", although it now installs
   `co-auth-ai` and the default is no agent credit (ADR 0009). Change it to
   "choose `co-auth-ai` per commit" in a substack-dumper session, under its
   own rules.
3. **fallow in mnq** (mnq rules: ADR via `node packages/cli/scripts/adr.ts new`,
   merge with `npm run mnq -- pr`, handouts in `specs/handouts/`). Start an
   mnq session and run `node .agents/scripts/resume.ts` first.
   - A workspace monorepo (`packages/cli`, `contracts`, `data-layer`,
     `fetch`, `maintenance-ui`). Without a config: 108 findings (26 unused
     files, likely entries fallow cannot see), 2.8% duplication.
   - Check its own JS checks (`js-exceptions.ts`) for overlap with fallow
     before adding a gate.
   - It does not run checks from a worktree (`js-exceptions.ts` resolves
     repos relative to `automation/trading/`): rely on CI, or resolve from
     the git toplevel first.
   - Then add `"fallow": {"package": "package.json"}` to its line in
     `consumers.json` here.

## 3. Open, smaller

- **form-engine rules test:** no test enforces the `packages/README.md`
  rules (no sibling path imports, no UI framework, references match deps,
  `.js` on relative imports). inquerito-casa had one before the extraction.
- **form-engine root devDependencies** `fflate`, `jspdf`, `zod` show as
  unused (the packages declare them). Check whether the root copies serve
  only tests before removing.
- **form-engine SSH:** `git@github.com` push fails for this repo on this
  machine. Push over HTTPS (`git push https://github.com/earcanjos-development/form-engine.git <branch>`).
- **First viabilidade release:** after the first `feat:` or `fix:` merges,
  check that the release PR opens (no CI on it, `GITHUB_TOKEN`).
- **mattpocock-skills plugin** reports 1.3.1; upstream tagged v1.3.2. Retry
  `claude plugin update mattpocock-skills@claude-plugins-official`.
- **Kit `agents/cursor/STATUS.md`** still names `/opsx-*` as a past test
  result. Retest Cursor with the OpenSpec 2 skills.
- **substack-dumper** pins the `skills` CLI at 1.9.0, the others at 1.9.1.
- **Existing fallow backlogs** (not blocking; the gate is new-only):
  inquerito-casa 55 dead-code, 2.06% duplication, 9 complex functions;
  form-engine 3 dead-code, 0%, 8 complex functions.

## 4. Gotchas learned

- **Check a PR is still open before pushing to it.** The operator merges
  fast: skills#19 merged with its first version 23 minutes before the
  agreed rework was pushed, and the rework landed on a dead branch. It took
  skills#21, a second release PR and two lock re-pins to recover. Run
  `gh pr view <n> --json state` before every follow-up push, and
  `git branch -r --contains <sha>` after.
- A lock PR pins a commit of skills `main`, not a release. It can open
  before the release PR merges, but only once the skill content is on main.
- `gh pr merge` and repo-settings PUTs are blocked for the agent. Pushing to
  another session's PR branch is blocked too: open a separate PR and give
  the merge order.
- `gh pr edit` fails (Projects classic GraphQL). Use
  `gh api -X PATCH repos/{o}/{r}/pulls/N -F body=@file`.
- skills CLI 1.9.1: a tree URL with a slash in the branch fails. Push a
  temporary branch without a slash, install, drop `ref` from the lock, then
  delete the branch.
- `npm run version` needs `GITHUB_TOKEN` (changelog-github).
- `fallow agent install` appends only its marked block when `AGENTS.md`
  exists, and is byte-stable on rerun. Write `AGENTS.md` from the
  fallow-baseline template first.
- The upstream `mwg-modern-web-guidance/guides/` folder (2.6 MB) is
  gitignored in every consumer; `npm run skills:restore` brings it back.
