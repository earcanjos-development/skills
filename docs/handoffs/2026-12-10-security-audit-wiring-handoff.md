---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-10T17:00:00Z"
title: "security-audit wired in form-engine (#26) and viabilidade (#23), both awaiting operator review; the checkout-restore lesson compounded; operator decisions consolidated"
summary: "skills main 499a2ad, v0.14.0. GitHub incident 2026-12-10 evening: no merges, and PR creation failed intermittently - four PRs now open and waiting (form-engine #26, viabilidade #23, skills #76 handoff+learning+CONCEPTS, skills #77 the TITLE_ARG fix). The 2026-12-09 handoff is closed; today wired form-engine and viabilidade (manual-only workflows, gates green), compounded the checkout-restore lesson (docs/solutions/workflow-issues/), seeded CONCEPTS.md, and FIXED the TITLE_ARG -t bug (PR #77; the broken parser blocked its own PR command - live proof). Investigations sharpened the operator decisions: no fixed skills CLI release exists (latest 1.10.1 still carries the vulnerable tar; devDependency only), xlsx use is one module in viabilidade, wrangler 4.173.0 still latest. Left: merge the four when GitHub recovers, the audit decisions, optional SAFEGUARD_API_KEY, the index rebuild PR, carried: mnq OpenSpec 2.3.0, worktree cleanup; viabilidade's modern-web-guidance/ leftover."
keywords: ["security-audit", "npm audit", "form-engine", "viabilidade", "GitHub incident", "TITLE_ARG", "checkout-restore", "untracked files", "wrangler", "skills CLI", "xlsx", "SAFEGUARD_API_KEY", "Release Please", "worktree cleanup", "mnq OpenSpec"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Section 2 in order. Items marked OPERATOR need the operator; the wiring PRs are theirs to review."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "every PR it named merged (form-engine#26, viabilidade#23, skills#76/#77, release #78 = v0.14.1); the worktree cleanup it carried is done (all seven removed); its GitHub-incident table is historical"
moved_to: "docs/handoffs/2026-12-10-security-rollout-complete-handoff.md"
---

# Handoff: security-audit wiring complete, review pending (2026-12-10)

Replaces `2026-12-09-security-audit-handoff.md` (closed by the PR that adds
this file): every item it named has landed - the skill (#73), its first live
fix (#75), the handoff index rebuild (#72), the release (operator merged
Release Please #74, skills v0.14.0), inquerito-casa's wiring (#57), its
in-range audit fixes (#58, released as 1.1.1 #59) - and its one carried
chore, the viabilidade checkout restore, is done and verified below.

## 0. Start here

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all
npm run gates
```

While this handoff is still an open PR, main does not know it: work from
this branch (`chore/wiring-handoff-checkout-lesson`, or `gh pr checkout
76`) until it merges.

GitHub incident, 2026-12-10 evening: the operator could not merge, and
`gh pr create` began failing with GraphQL errors mid-session. Four
branches are pushed and waiting; nothing is lost, nothing is unpushed:

| Repo | Branch | PR | State |
|---|---|---|---|
| form-engine | ci/security-audit-wiring | #26 | open, checks passed |
| viabilidade | ci/security-audit-wiring | #23 | open, checks passed |
| skills | chore/wiring-handoff-checkout-lesson | #76 | open, checks pending |
| skills | fix/title-arg-token-boundary (9e4b019) | #77 | open, created after the incident cleared intermittently |

## 1. Done since the 2026-12-09 handoff

| Item | Where |
|---|---|
| viabilidade checkout restored: dirty edits were verbatim duplicates of #21/#22 (skills-lock.json byte-identical to origin/main); untracked files verified against origin one by one before removal; clean pull to ef604ef | local checkout, verified 2026-12-10 |
| The restore discipline compounded as a learning (git restore alone leaves the pull blocked; check `git ls-tree origin/main` per untracked path before any `rm`) | docs/solutions/workflow-issues/skills-upgrade-checkout-untracked-files.md (this PR) |
| CONCEPTS.md seeded (this repo's first): Handoff, Vendored skill, Skill pin, Consumer repo | CONCEPTS.md (this PR) |
| TITLE_ARG fixed: `-t` now needs a token boundary, so words like "dev-tree" no longer read as titles; 4 new tests, suite 16/16, gates green | branch fix/title-arg-token-boundary, pushed; PR pending (incident) |
| form-engine wired: skill vendored (lock pin 499a2ad), security.yml + config written, AGENTS.md line, 4 audit findings recorded (all operator decisions) | PR form-engine#26, open, kind:infra, gates green |
| viabilidade wired: same wiring, 6 audit findings recorded (same wrangler/tar families plus xlsx) | PR viabilidade#23, open, kind:infra + needs-ci, gates green |
| Both workflows are `workflow_dispatch` only - no push/pr/schedule triggers, zero Actions budget until run by hand | .github/workflows/security.yml in both PRs |

## 2. Next, in order

1. **OPERATOR: review and squash-merge** form-engine#26 and viabilidade#23.
   After each merge: delete the branch (local and remote), `git remote
   prune origin`, and confirm Actions > Security appears on the repo; a
   single by-hand `audit` tick proves the end-to-end run (that is the
   point of the budget: manual only, run when wanted).
2. **OPERATOR decisions, one each** (all recorded in the PR bodies; the
   audit gate enforces none until run):
   - wrangler 4.169.1 -> 4.173.0 (semver-compatible bump of the exact
     pin; 4.173.0 still the latest 4.x, checked 2026-12-10): clears
     miniflare + wrangler + ws in **both** inquerito-casa and
     viabilidade; re-approves the new workerd install script.
   - `skills` CLI tar advisories (22 GHSAs, all three repos): **no fixed
     release exists** - probed 2026-12-10, even the latest `skills@1.10.1`
     audits with the same high tar findings, and npm's only computed fix
     is the breaking 1.8.0 downgrade. `skills` is a devDependency in all
     three repos, so the advisory never ships to users. Realistic options:
     an allowlist entry (reason + expiry, waiting for upstream `skills` to
     bump its tar pin), or accept the 1.8.0 downgrade and lose the current
     CLI.
   - form-engine: vitest 5.1.2 breaking bump clears the vitest +
     tinypool criticals.
   - viabilidade: `xlsx` (abandoned on npm, no fix; the app parses user
     Excel imports) - a product-level migration decision. Scope checked
     2026-12-10: usage is contained to `src/client/excel.ts`
     (`import * as XLSX`); the other three files only wire the file input
     DOM id - a one-module migration, SheetJS CDN build or exceljs.
3. **OPERATOR, optional**: `SAFEGUARD_API_KEY` (scopes `scans:trigger`,
   `scans:read`) into any repo that wants the sca job. Without it the job
   fails with that same instruction, by design; the free tier meters 100
   components a month, so it stays manual-tick only.
4. **Handoff index rebuild**: `npm run records -- collect --write`, in a
   PR of its own (this PR never edits `docs/handoffs/README.md`).
5. **ci-kind.mjs TITLE_ARG fix** (carried from the 2026-12-09 session):
   FIXED and PR #77 open (16/16 tests, gates green; the broken parser
   blocked its own PR command twice before the fix - live proof). After
   it merges and a skills release follows, the four consumers named by
   `check-sources --used-by ci-on-demand` each need
   `npm run skills:upgrade`: substack-dumper, inquerito-casa,
   viabilidade, form-engine.
6. **viabilidade leftover**: `.agents/skills/modern-web-guidance/`
   (2.5 MB, untracked, 0 files in origin/main, but still referenced by
   its committed skills-lock.json) - delete or commit in a follow-up;
   flagged in PR #23's body. Do not blind-`git-clean` it: that is the
   exact trap the new learning documents.
7. **Carried, unchanged**: mnq OpenSpec 2.3.0 (its own session); the
   rollout-14 worktree cleanup list (verified still present 2026-12-10):
   form-engine-scripts, inquerito-casa-scripts, viabilidade-scripts,
   inquerito-casa-chores, viabilidade-chores, form-engine-release-test,
   this repo's `.claude/worktrees/pins-fallow-openspec` (locked); the old
   list's inquerito-casa-ci is already gone).
8. **AGENTS.md discoverability lines** (gap noted by the ce-compound run,
   not applied headless): AGENTS.md does not yet surface
   `docs/solutions/` or `CONCEPTS.md`, so agents will not find the
   knowledge store. With the operator's tick, add the two one-liners
   from the PR body.

## 3. Gotchas (new)

- Restoring a stale consumer checkout: `git restore` alone is never
  enough after a skills upgrade - `git pull --ff-only` aborts on
  untracked files origin has learned to track, and untracked is not
  evidence of a file's origin. The per-path check is
  `git ls-tree origin/main -- <path>` (IN origin -> duplicate, safe to
  rm; absent -> genuine leftover, keep). Full worked example in
  docs/solutions/workflow-issues/skills-upgrade-checkout-untracked-files.md.
- Budget discipline (operator-set 2026-12-10): almost no Actions budget
  on the private repos - security workflows run only when triggered by
  hand; viabilidade PRs stay `needs-ci` (no `ci` label without asking);
  the pre-push local gates are the enforcement. form-engine is public
  (free Actions), its checks.yml runs on its own.
- A closed handoff's body is never edited: the incomplete
  checkout-restore instruction stays in the rollout-14 body forever; the
  correction lives in the learning doc and here, not there.
