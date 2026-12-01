---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-01T15:30:00Z"
title: "skills: CI only where it pays (context-aware PR kinds, CI on releases), records config for release repos, release 0.8.0, then rollout-7 leftovers"
summary: "main e2d809d. skills#29 (collect --index-only) and #30 (this repo's handoffs on frontmatter status) merged from a substack-dumper session; changeset collect-index-only (minor) waits for 0.8.0. New operator decision on 2026-12-01: CI is wanted, build minutes are not wasted. PR skills must know from context whether a PR needs CI; releases, tags and versioning always run CI, at least on GitHub. Next: ADR 0013 and the PR-kinds change, records config for release repos, release 0.8.0, then rollout-7's open steps (first deploys, inquerito-casa/viabilidade locks, mnq fallow)."
keywords: ["ci policy", "build minutes", "pr kinds", "human-pr", "release-versioning", "deploy-on-release", "workflow_dispatch", "merge-safe-records", "collect --index-only", "records config", "release 0.8.0", "substack-dumper release please"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs and node scripts/check-sources.mjs --all. Then section 3 in order: ADR 0013 + PR-kinds change first, records config second, release 0.8.0 third, then section 4 (rollout-7 leftovers)."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "rollout-8 done: ADR 0013/0014, ci-on-demand, Release Please here and in the apps, skills-upgrade; first deploys done"
moved_to: "skills-rollout-9"
---

# Handoff: skills rollout, part 8 (2026-12-01)

Replaces `2026-12-01-skills-rollout-7-handoff.md` (closed by this PR; its
section 0 "clean-context start", repo table, release steps and gotchas still
hold and are not repeated in full here). Written from a substack-dumper
session (`substack-dumper` client-transport-11) that did skills work on the
side; this session takes the skills work over so substack-dumper goes back to
its own queue.

## 0. Start

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs                 # open handoffs (now from frontmatter), open PRs, last merges
node scripts/check-sources.mjs --all    # 1 problem expected until substack-dumper refreshes its lock (section 1)
npm run records -- check                # 0 problem(s)
```

Read, in this order: `AGENTS.md` (its "Session start" section changed in #30),
this handoff, rollout-7 section 0 (how the operator works, repo table, gates),
then the skill a step names. ADRs: `.agents/adr/0001`-`0012`.

## 1. What changed since rollout-7 (all merged)

| PR | What | Why |
|---|---|---|
| skills#28 | Release 0.7.0 (deploy-on-release, merge-safe-records, compound patch); tag `v0.7.0` pushed (the repo's first tag) | rollout-7 step 3 |
| skills#29 | `merge-safe-records`: `records.mjs collect --index-only` rebuilds the handoff index and leaves `changelog.d/` fragments; `check --base` accepts a branch whose only index change is exactly the rebuilt block (text outside the markers as on the base); a hand edit still fails. 3 new tests (13 total). Changeset `collect-index-only.md` (minor) | In substack-dumper#127 a `collect --write` run only to rebuild the index folded that PR's own changelog entry; it had to be restored from git |
| skills#30 | This repo uses its own skill: 9 handoffs got `status` / `status_note` / `moved_to` frontmatter (`migrate-handoffs` from the old index), `docs/handoffs/README.md` lists are generated between the records markers, `scripts/resume.mjs` reads status through the skill's `readHandoff` ("Not in the index" became "No status in the frontmatter"), `npm run records -- <cmd>`, `AGENTS.md` session-start rule. No changeset (nothing changes for consumers) | rollout-7 step 5 |
| substack-dumper#130 | its lock pins `human-pr` at eab5fc5 (step 8) | rollout-7 step 4, substack-dumper part |
| substack-dumper#132 | its `AGENTS.md` says agent credit only via `co-auth-ai` per commit | rollout-7 step 6 |

So from rollout-7 section 2: steps 1, 3, 5, 6 are done; step 4 is done for
substack-dumper only. Steps 2 (first dashboard deploys), 4 (inquerito-casa
and viabilidade locks) and 7 (mnq fallow) were **not touched or verified**
by the substack-dumper session. Check them before assuming anything
(section 4).

`check-sources --all` on 2026-12-01 15:20 UTC: 1 problem.
substack-dumper's lock has `merge-safe-records` at 615fb7b, but upstream
changed it in #29. The substack-dumper session refreshes it (its queue
item 2), so this session does not need to act on it.

How to close a handoff now: `npm run records -- close <file> --note "..."
--moved-to "..."` in the next handoff's PR. Never edit
`docs/handoffs/README.md` by hand. `npm run records -- collect --index-only
--write`, in a PR of its own, refreshes the index. This PR only closes
rollout-7 in its frontmatter, so the index lists stay stale until then.

## 2. Operator decision, 2026-12-01: CI where it pays, not "no CI"

Earlier handoffs and agent memory in substack-dumper recorded "don't spend CI
credits; QA runs locally". The operator corrected that on 2026-12-01, in
their words: "that is not true... I want to be able to trigger CIs either
GitHub either elsewhere... I just want to avoid build minutes when not
needed". They want **different kinds of PR skills**, so an agent creating a
PR knows from the context whether that PR needs CI, does not need it yet,
or needs it because it is a release. The starting point they named: **when
making releases, tagging and versioning, CI runs, at least on GitHub.**

What this means for the skills:

- **`human-pr`** (always-on) decides nothing about CI today. It should
  classify the PR from what it carries and say so in the body, with a
  `CI:` line next to the existing "Merge order" line. A starting set of
  kinds (the session's call, recorded in the ADR):

  | Kind | Typical content | CI |
  |---|---|---|
  | records / docs | handoffs, changelog fragments, `docs/`, `AGENTS.md`, collect PRs | none; the repo's local doc checks only |
  | code | source and tests | the repo's local gates (named in its `AGENTS.md`); CI only on request (label or manual run) until the repo says otherwise |
  | release | the release PR (Release Please, `release/next` with changesets), version bumps, tags | **CI required**, on GitHub at least; the tag and publish or deploy follow it |
  | deploy / infra | workflows, deploy config | CI on request; a dry run where the tool has one |

- **Mechanism, not just words.** In repos with workflows, "on request" needs
  a trigger that costs nothing until used: `workflow_dispatch`, a PR label
  (`pull_request: types: [labeled]` gated on a `ci` label), and
  `paths-ignore` for docs-only changes. Release CI runs from the release
  workflow itself (`release-versioning` rule: a `GITHUB_TOKEN` event starts
  no other workflow, so run the checks in the same workflow, or give the
  action an app token or a PAT).
- **Conflict to settle in the ADR:** `deploy-on-release` rule 5 says "PRs are
  checked, not deployed. CI on pull requests runs the gates." With the new
  decision, that becomes "every PR runs the gates locally; CI on a PR only
  for the kinds that need it". inquerito-casa and viabilidade run `verify`
  on every PR today; decide per repo whether to switch them, and do not
  change them without the operator.
- **Where it lives:** extend `human-pr` (always-on, every repo has it), or a
  new skill (for example `engineering/ci-on-demand`) that `human-pr`,
  `release-versioning` and `deploy-on-release` point to. Recommendation: the
  kinds table and the `CI:` line in `human-pr`; the workflow triggers in
  `release-versioning` and `deploy-on-release` references, because those
  skills own the workflows. Mirror mattpocock/skills structure (ADR 0001).
  Don't add a special case.
- **Elsewhere than GitHub:** the operator wants to be able to run CI
  elsewhere too. `release-versioning` already has
  `references/gitlab-bitbucket.md`. Name the local equivalent per repo
  (substack-dumper: `scripts/dev/qa.sh --check`; Node repos: their npm
  gates), so "CI" means the same gates wherever they run.

Who uses it first: substack-dumper is a **private** repo with no workflows
today. Its owner wants Release Please (squash-only merges, `feat:`/`fix:` PR
titles, Release Please workflow). Under this policy its workflow should run
the QA gates only for the release PR and the tag, and on manual dispatch.
substack-dumper adopts it in its own session once the pieces below are
released.

## 3. Next, in order (one PR each, changeset per user-facing change)

1. **ADR 0013 "CI where it pays" and the PR-kinds change.** Write the ADR
   from section 2 (decision, kinds, triggers, the `deploy-on-release` rule 5
   change, status of existing repos). Then change `human-pr` (kinds table,
   `CI:` line in the draft, how to tell the kind from the diff), and the
   `release-versioning` / `deploy-on-release` workflow guidance (release CI in
   the release workflow; `workflow_dispatch`, `ci` label and `paths-ignore`
   on PR workflows). Update the docs pages under `docs/engineering/` (four
   sections each). Changeset: minor. Name the consumers with
   `node scripts/check-sources.mjs --used-by human-pr` (and the other two).
   Show the operator the kinds table before building on it: it is their
   policy.
2. **records config for repos that release.** A changesets or Release Please
   PR edits `CHANGELOG.md`, and `records.mjs check --base` flags that
   ("edited outside collect"). This repo's `AGENTS.md` carries the caveat
   today. Add a config key that turns the changelog half off
   (`"changelog": null` in the `--config` JSON: `new`, the fragment checks
   and the fold are skipped; handoffs still work), test-first in
   `skills/documentation/merge-safe-records/scripts/records.test.mjs`. Use it
   here (`npm run records` passes `--config`) and drop the caveat from
   `AGENTS.md`. Say in SKILL.md that a repo using `release-versioning` sets
   it. Changeset: minor. substack-dumper needs it once Release Please lands.
3. **Release 0.8.0** (`release/next`): changesets waiting:
   `collect-index-only` plus whatever steps 1-2 add. Same steps as rollout-7
   section 0 "Releases of this repo"; tag `v0.8.0` after the merge
   (`git tag v0.8.0 origin/main && git push origin v0.8.0`). Under the new
   policy this is the kind of PR that needs CI; this repo has no workflows
   (`gh api repos/earcanjos-development/skills/actions/workflows` shows 0),
   so its gates run locally (`claude plugin validate .`,
   `npm run check-plugin-version`, `check-sources --all`,
   `node --test skills/documentation/merge-safe-records/scripts/records.test.mjs`).
   Whether this repo gets a release workflow is part of the ADR.
4. **Tell substack-dumper** (it reads its own handoffs only): after 0.8.0, its
   session runs `npx skills update -p -y`. Its handoff
   `docs/handoffs/2026-12-01-client-transport-11-handoff.md` queue items 5
   (records config) and 6 (Release Please) now depend on steps 1-2 here.

## 4. Rollout-7 leftovers (verify first, then carry on)

From rollout-7 section 2, not touched by the substack-dumper session:

- **Step 2, first deploys** with the operator: tick `default` on
  viabilidade#15 and inquerito-casa#21, then `moura`; check the status table
  fills. Details and failure modes in rollout-7.
- **Step 4, lock updates** for inquerito-casa and viabilidade (add
  `earcanjos-deploy-on-release`; diff their vendored
  `.github/scripts/deploy-dashboard.mjs` against the template).
- **Step 7, fallow in mnq** (its own session and rules).
- Rollout-7 section 3 (smaller items) still applies. Under the new CI
  policy, one item there is now more urgent: inquerito-casa `deploy.yml`
  publishes `dist/default` to GitHub Pages on every merge, which is exactly
  the build minutes the operator wants to avoid. Ask whether Pages is still
  used.

## 5. Branches to clean up (operator; auto mode blocks deletes)

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
git branch -d feat/collect-index-only docs/handoff-status-frontmatter docs/rollout-8-handoff
git push origin --delete feat/collect-index-only docs/handoff-status-frontmatter docs/rollout-8-handoff
git worktree remove ../skills-rollout-8
```

## 6. Gotchas from this round

- **`check --base` sees only commits.** Run it after committing. skills#30's
  body first claimed 0 problems from a pre-commit run; the real answer was 1
  (the one-time index setup) and the body was corrected.
- **A test that passes before the fix proves nothing** (substack-dumper#131):
  make the test feed a value the old code cannot produce.
- **`parseArgs` in `records.mjs`:** a new boolean flag must be added to
  `FLAGS`, or it eats the next argument as its value.
- **Peer sessions:** `ListAgents` shows other Claude sessions on this
  machine. One was idle ("Skills rollout-5 handoff follow-up PRs"). Pull
  `main` before numbering an ADR (0013 is next) or touching shared files.
