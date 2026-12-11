---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-10T17:40:00Z"
title: "security-audit rollout complete (all PRs merged, skills 0.14.1 released); the operator decision matrix (options, pros, cons) and the forgotten sweep"
summary: "skills main 6c93ee3, v0.14.1. Everything the 2026-12-09/10 sessions built is merged and live: the security-audit skill (v0.14.0) wired into inquerito-casa (#57), form-engine (#26) and viabilidade (#23) with manual-only Security workflows registered on all three, the TITLE_ARG fix released in 0.14.1 (#77/#78), the checkout-restore learning + CONCEPTS.md on main (#76), the stale worktree cleanup DONE (all seven removed, branches deleted), and all wiring branches deleted. Audit gates live: inquerito-casa 5, form-engine 4, viabilidade 6 findings - every one an operator decision, none enforced until run by hand. This handoff is the cold-start menu: section 2 is the decision matrix (wrangler, skills CLI tar, vitest, xlsx, SAFEGUARD_API_KEY, the leftover, the unwired consumers), section 3 the executable tasks (index rebuild, skills:upgrade x4, by-hand audit ticks), section 4 the forgotten list (index drift since #72, AGENTS.md discoverability, the skills repo's own .claude/, self-hosting, mnq OpenSpec carried, release smoke)."
keywords: ["security-audit", "npm audit", "decision matrix", "wrangler", "skills CLI", "tar", "vitest", "xlsx", "SAFEGUARD_API_KEY", "modern-web-guidance", "skills:upgrade", "index rebuild", "discoverability", "worktree cleanup", "mnq OpenSpec"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Section 2 (decisions) is the operator's - present the options, do not pick for them. Section 3 is executable in order. Section 4 names what earlier handoffs dropped."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "every D-decision the operator took was executed; all ten PRs merged 2026-12-11 13:47-13:54Z and released (skills 0.15.0, inquerito-casa 1.1.2, viabilidade 1.1.1 - both deployed with smoke SUCCESS, the fix proven live); D2 completed in three open upgrade PRs; D8 (the SheetJS export's shared home) opened in the successor"
moved_to: "docs/handoffs/2026-12-11-d-batch-merged-handoff.md"
---

# Handoff: rollout complete - decisions, tasks, forgotten things (2026-12-10, night)

Replaces `2026-12-10-security-audit-wiring-handoff.md` (closed by the PR that
adds this file): every PR it named is merged - form-engine#26,
viabilidade#23, skills#76, skills#77, and the Release Please PR #78
(operator: skills v0.14.1, the title-arg fix is released). The GitHub
incident cleared; nothing was lost anywhere.

## 0. Start here

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all
npm run gates
```

While this handoff is still an open PR, main does not know it: work from
this branch until it merges.

## 1. Done (the whole arc, all merged and live)

| Item | Evidence |
|---|---|
| security-audit skill shipped (audit.mjs check/fix, sca.mjs, audit-setup.mjs, 14 tests, ADR 0017) | skills#73, released 0.14.0 (#74) |
| Wired + registered, manual-only (`workflow_dispatch`) Security workflow | inquerito-casa#57, form-engine#26, viabilidade#23 - "Security" listed in each repo's Actions |
| Fixer proven live twice (skills#75: 109 stale lockfile entries; inquerito-casa#58: 13 -> 5 findings) | merged, released 1.1.1 (#59) |
| TITLE_ARG `-t` bug fixed and released 0.14.1 | skills#77 + #78; the broken parser blocked its own PR command twice - live proof |
| checkout-restore learning + CONCEPTS.md (first learning, first glossary) | skills#76, on main |
| viabilidade stale checkout restored (the rollout-14 carried item) | verified 2026-12-10, superseded by the learning doc |
| **worktree cleanup: DONE** (carried since rollout-14) | all 7 removed 2026-12-10: form-engine-scripts, form-engine-release-test, inquerito-casa-scripts, inquerito-casa-chores, viabilidade-scripts, viabilidade-chores, and the locked pins-fallow-openspec; every branch deleted, remotes pruned |
| wiring branches deleted local+remote | verified |

Audit gates, live on main, nothing enforced until run by hand:
inquerito-casa **5**, form-engine **4**, viabilidade **6** findings.

## 2. Decisions for the operator (options, pros, cons)

None of these block anything; the audit gate enforces nothing until a
human runs it. One small PR per decision once taken.

### D1. wrangler 4.169.1 -> 4.173.0 (inquerito-casa + viabilidade, devDependency, exact pin)

Clears miniflare + wrangler + ws = 3 highs per repo (6 of the 15 total
findings). 4.173.0 is still the latest 4.x (checked 2026-12-10).

- **A. Bump the exact pin.** Pros: clears the largest family; latest 4.x;
  lockfile+package.json only. Cons: re-approves the new workerd install
  script (the repos pin install-script approvals - a new approval entry,
  which is the point of that guard); the pin will drift again.
- **B. Allowlist the three findings (reason + expiry).** Pros: no churn,
  no re-approval. Cons: 6 highs stay red on every audit; the expiry just
  postpones the same decision.

### D2. `skills` CLI tar advisories - 22 GHSAs (all three repos, devDependency)

Probed 2026-12-10: **no fixed release exists** - the latest `skills@1.10.1`
audits with the same two highs; npm's only computed fix is the breaking
1.8.0 downgrade. The CLI is a devDependency, so the advisory never ships
to users.

- **A. Allowlist (tar/skills findings) with reason + expiry.** Pros: keeps
  the current CLI (1.9.1); zero breakage; honest "known-accepted" record.
  Cons: needs a watch on upstream `skills` releases until they bump their
  tar pin; expiry forces a review.
- **B. Downgrade to 1.8.0 (npm's fix).** Pros: audit-quiet with no
  allowlist entry. Cons: breaking, unclear what 1.9.x features the
  skills:add/upgrade flows lose; fights the pin style the repos use.
- Recommended shape: **A + a reminder issue** upstream; revisit at expiry.

### D3. vitest 5.1.2 (form-engine only, devDependency, breaking)

Clears vitest GHSA-82fw + tinypool's two criticals.

- **A. Take the breaking bump.** Pros: clears 3 criticals (the loudest
  findings anywhere). Cons: vitest 5 is a major - 24 test files / 407
  tests may need migration; effort unknown until tried.
- **B. Allowlist with expiry.** Pros: no test-suite churn now. Cons:
  criticals stay red; the noise hides future real ones.

### D4. xlsx (viabilidade only - the ONE runtime dependency among the findings)

GHSA-4r6h-8v6p-xvw6 (prototype pollution) + GHSA-5pgg-2g8v-p4x9 (ReDoS),
abandoned on npm, no fix. Scope checked: usage is contained to
`src/client/excel.ts` (`import * as XLSX`); app.ts / CurrentPage.tsx /
ThresholdsPanel.tsx only wire the file-input DOM id. The feature parses
**user-supplied** .xlsx/.xls files, so this is reachable from untrusted
input, not a dev-only annoyance.

- **A. SheetJS CDN build** (the vendor's official distribution since the
  npm abandonment). Pros: same API - near drop-in for excel.ts; actively
  patched. Cons: off-npm (vendored file or CDN URL + integrity hash);
  breaks the npm-lockfile purity; manual update path.
- **B. exceljs.** Pros: on npm, maintained, lockfile-true. Cons:
  different API - a real rewrite of excel.ts; heavier bundle; import
  behavior differences to verify against the original spreadsheet.
- **C. Allowlist.** Cons: accepted prototype-pollution on untrusted input;
  the worst trade in this list - listed for completeness, not recommended.

### D5. SAFEGUARD_API_KEY (optional, any repo wanting the sca job)

- **A. Add the secret** (Safeguard Settings > Developer; scopes
  `scans:trigger`, `scans:read`). Pros: the deep SCA step becomes runnable
  by hand. Cons: free tier meters 100 components/month - stays
  manual-tick-only by design.
- **B. Skip.** The sca job fails fast with the same instruction, by
  design; nothing else changes.

### D6. viabilidade's `modern-web-guidance/` leftover (2.5 MB, untracked, absent from origin)

The old unprefixed install; the lock's `mwg-modern-web-guidance` entry
targets `.agents/skills/mwg-modern-web-guidance/`, not this path.

- **A. Delete it** (after a `skills:restore` dry-check shows nothing
  recreates the path). Pros: 2.5 MB gone; the audit-noise dir gone.
  Cons: none found - it is the exact trap the learning doc documents, so
  delete it *deliberately*, not via `git clean`.
- **B. Commit it.** No known reason; its guides are gitignored upstream.

### D7. Wire the other consumers? (substack-dumper, mnq, agents-compatibility)

The skill exists; only the three app repos are wired. Consumers.json
lists six.

- **A. Wire them too** (two commands + a PR each, the proven pattern).
- **B. Leave.** They may not want security workflows at all.

## 3. Tasks to execute (in order)

1. **Handoff index rebuild** (`npm run records -- collect --write`, its
   own PR): the README still shows rollout-14 as "Current" - the 12-09,
   12-10 and this handoff are all missing from the index. Carried since
   #72; the drift grows with every handoff.
2. **`npm run skills:upgrade` in the four consumers** (substack-dumper,
   inquerito-casa, viabilidade, form-engine - `check-sources` confirms
   all four out of date for the ci-on-demand fix released in 0.14.1):
   one PR each; this also fixes their local hooks' title parser (the
   vendored copy still has the old regex until then).
3. **One by-hand `audit` tick per repo** (Actions > Security > Run
   workflow, tick `audit`) to prove the registered workflow end-to-end
   once - manual-only, budget-cheap, exactly the intended usage.
4. **Execute the taken decisions** (section 2): each is a small PR -
   allowlist entries, the wrangler pin bump (+ the workerd approval), a
   vitest migration, or the xlsx rewrite. Order by whatever you decide
   first; D4 is the only one that changes shipped code.

## 4. Missing things we had forgotten

- **The index drift is three handoffs deep** (above, task 1) - every
  session read a stale "Current" list.
- **AGENTS.md discoverability**: nothing in this repo's AGENTS.md points
  at `docs/solutions/` or `CONCEPTS.md`; agents will not find the
  knowledge store. Two one-liners are ready (previous PR body); apply
  with consent - the headless ce-compound run correctly refused to.
- **The skills repo's own `.claude/`**: untracked, never decided. It held
  the worktrees (now emptied); decide commit-vs-ignore so `git status`
  stops warning. Consumer repos commit their `.claude/skills` links;
  the source repo never made the call.
- **The skills repo self-hosts nothing**: its own audit is clean (since
  #75) but it has no Security workflow; the skill could wire its own
  home the same two commands. Cheap symmetry, or skip.
- **mnq OpenSpec 2.3.0**: carried since rollout-14, never done, always
  "its own session". Either schedule it or drop it from the carry list.
- **Release smoke**: inquerito-casa 1.1.1 merged a Release Please PR
  (deploys on release); confirm the smoke check actually ran post-deploy,
  per earcanjos-deploy-on-release. skills 0.14.1 publishes nothing
  (no deploy). form-engine #26 was `ci:` - correctly no release.

## 5. Gotchas (durable)

- Budget discipline (operator-set): Security workflows are
  `workflow_dispatch`-only everywhere; private repos stay `needs-ci`;
  SCA never auto-triggers (metered).
- Restoring a stale consumer checkout after a skills upgrade:
  `docs/solutions/workflow-issues/skills-upgrade-checkout-untracked-files.md`
  - never blind-`git clean`.
- A closed handoff's body is never edited; corrections go in the
  successor (this file) or a learning.
- The local title-parser hook still runs the OLD vendored ci-kind.mjs
  until each consumer runs `skills:upgrade` (task 2); until then, keep
  `gh pr create` commands free of stray `-t` text, or use
  `--body-file` in a clean command.
