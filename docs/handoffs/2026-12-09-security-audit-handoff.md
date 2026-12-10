---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-09T19:05:00Z"
title: "skills: security-audit shipped (npm audit gate + fix, Safeguard SCA step, ADR 0017); handoff index rebuilt (#72); wire the repos next"
summary: "skills main 3178f6f, v0.13.1. This PR adds engineering/security-audit: three stdlib scripts with tests (audit.mjs check/fix, sca.mjs, audit-setup.mjs), a standalone security.yml template, SKILL.md, docs page, ADR 0017, plugin entry. Chore #72 rebuilt the handoff index (rollout-14 step 2). Rollout-14's four PRs are all merged, so it closes here. Left: merge this PR, then wire inquerito-casa (then viabilidade, form-engine) with skills:add + audit-setup apply, add the SAFEGUARD_API_KEY secret (OPERATOR), pick the Release Please bump (0.14.0), fix this repo's own cross-spawn critical (npm audit fix, in-range), carried: mnq OpenSpec 2.3.0, worktree cleanup, viabilidade checkout restore."
keywords: ["security-audit", "npm audit", "safeguard", "SCA", "overrides", "security.yml", "ADR 0017", "SAFEGUARD_API_KEY", "cross-spawn", "Release Please 0.14.0", "worktree cleanup", "mnq OpenSpec"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Section 0, then section 2 in order. Items marked OPERATOR need the operator."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "every PR it names merged (skill #73, fix #75, index #72, release #74 by the operator, inquerito-casa #57/#58/#59); the carried viabilidade checkout restore is done - verified against origin and superseded by the checkout-restore learning"
moved_to: "docs/handoffs/2026-12-10-security-audit-wiring-handoff.md"
---

# Handoff: security audit skill (2026-12-09, evening)

Replaces `2026-12-04-skills-rollout-14-handoff.md` (closed by the PR that
adds this file: its four PRs - skills#69, form-engine#22,
inquerito-casa#50, viabilidade#22 - are all merged, and its step 2, the
index refresh, landed as #72). The operator asked for optional, shared
security pipeline steps ("NPM audit fix is our cheap security step";
Safeguard SCA "available as a pipeline step" despite its limits) and
told the session to do everything without stopping.

## 0. Start here

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all
npm run gates
```

## 1. Done since rollout-14

| Item | Where |
|---|---|
| handoff index rebuilt (rollout-14 step 2) | #72 |
| `engineering/security-audit`: npm audit gate + fix, Safeguard SCA step, repo wiring, all stdlib with tests | this PR, ADR 0017 |
| npm audit JSON quirks pinned in tests (`via.name` is the package's own name, ids come from the advisory url; `fixAvailable: true` means an in-range lockfile bump) | scripts/audit.test.mjs |
| Safeguard facts the script encodes: CLI-only CI, `SAFEGUARD_API_KEY` (scopes scans:trigger, scans:read), `ci scan --local --wait --fail-on`, free tier 100 components/month | scripts/sca.mjs, SKILL.md |

## 2. Next, in order

1. **Merge this PR**, then wire the repos, one PR each (the lock must pin
   a main commit):
   `npm run skills:add -- earcanjos-development/skills --skill security-audit --rename earcanjos-security-audit -y`,
   then `node .agents/skills/earcanjos-security-audit/scripts/audit-setup.mjs apply`.
   inquerito-casa first (it also gets an AGENTS.md line), then
   viabilidade, then form-engine.
2. **SAFEGUARD_API_KEY secret** (OPERATOR): Safeguard Settings >
   Developer, scopes `scans:trigger` and `scans:read`, into each repo
   that wants the sca job. Without it the job fails with that same
   instruction, by design.
3. **cross-spawn critical in THIS repo**: `npm audit` flags it (three
   GHSAs, fixAvailable in-range). One `fix:` PR running
   `node skills/engineering/security-audit/scripts/audit.mjs fix` - the
   skill's first live fix.
4. **Release Please**: the PR this merge opens is 0.14.0 (a new skill is
   `feat:`); choose the bump in Actions (OPERATOR) and merge it to
   release.
5. **Carried from rollout-14**, unchanged: mnq OpenSpec 2.3.0 (its own
   session), worktree cleanup, viabilidade checkout restore (section 4).

## 3. Gotchas (new)

- npm audit JSON: an advisory's id is the **url basename**; `via.name`
  is the package's own name. `fixAvailable: true` (plain boolean) means
  the fix is an in-range lockfile bump; the object form names the
  package or parent to change. The tests encode both.
- Dependabot never updates `overrides` pins; people and agents do.
  Renovate would - a separate decision if automation is ever wanted.
- The SCA job must never get an automatic trigger: the free tier meters
  100 components a month. Manual tick or a calling workflow only.

## 4. Carried (unchanged from rollout-14)

- **mnq OpenSpec 2.3.0**: in an mnq session, `npm i -D -E
  @fission-ai/openspec@2.3.0 && npx openspec update`.
- **Worktree cleanup**: empty or merged worktrees
  (`form-engine-scripts`, `inquerito-casa-scripts`,
  `viabilidade-scripts`, `inquerito-casa-ci`, `inquerito-casa-chores`,
  `viabilidade-chores`, `form-engine-release-test`, this repo's
  `.claude/worktrees/pins-fallow-openspec`): `git -C <repo> worktree
  remove <path>`, then delete the branch.
- **viabilidade checkout**: uncommitted edits under
  `.agents/skills/earcanjos-ci-on-demand/`; if the diff matches what
  #21 merged, `git restore .agents`.
