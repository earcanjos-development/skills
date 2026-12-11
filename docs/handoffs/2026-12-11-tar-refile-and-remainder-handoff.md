---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-11T15:10:00Z"
title: "all fourteen PRs merged and every repo audit-quiet on main; the tar reminder was misdirected and upstream closed it — re-file at vercel-labs/skills FIRST (the operator's explicit must-do); then D8, the index rebuild, and the small carries"
summary: "Everything is merged: the ten 2026-12-10 PRs (13:47-13:54Z) plus the three D2 upgrade PRs and the 2026-12-11 handoff PR (14:47-14:49Z); skills released 0.15.0 then 0.15.1 (#85, #84 collected), inquerito-casa 1.1.2 and viabilidade 1.1.1 deployed with smoke PROVEN (runs 48796656127 / 48796542670 - the first smokes since the wiring existed), form-engine's npm patch pending. Audit-quiet verified ON MAIN this session in all three app repos: '2 at or above high, 0 failing' each, the two findings the known-accepted skills CLI chain, allowed with reason + 2027-03-10 expiry. check-sources --all reports exactly 2 problems, both deliberate carries (substack-dumper's ci-on-demand drift, mnq's openspec 2.2.0). THE NEWS the operator flagged: mattpocock/skills#1579 was CLOSED by upstream as misdirected - the npm 'skills' CLI is published from vercel-labs/skills; mattpocock/skills only holds the skill files the CLI installs. Task 0 for the next session, the operator's explicit must-first: re-file the tar reminder against vercel-labs/skills, update the three D2 allowlist reasons to cite the new issue, and correct our own sources/mattpocock.md which conflated the two. Remainder: index rebuild after this PR (drift two handoffs deep), D8 (the SheetJS export's real home - the operator wants a shared tool, not a viabilidade-local vendored file), release flow, mnq January, substack-dumper awaiting the word, the never-ticked Security workflow."
keywords: ["vercel-labs/skills", "tar advisory", "misdirected issue", "re-file", "sources correction", "audit-quiet", "D2 allowlist", "0.15.1", "smoke proven", "D8", "form-xlsx", "index rebuild", "substack-dumper", "mnq OpenSpec"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Task 0 (section 3) is the operator's explicit must-first: the vercel-labs re-file + the three reason updates + our sources-page correction. D8 (section 2) is the operator's decision. The index rebuild is gated on this PR merging - do not attempt it from main before that."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "tasks 0 and 1 landed, better than planned: the tar advisory was already tracked at vercel-labs/skills#2947 (fix merged upstream in #2965, release pending), so the re-file became a citation swap with zero external footprint; the release flow closed form-* 0.4.0 and inquerito-casa adopted it"
moved_to: "docs/handoffs/2026-12-11-closeout-and-carries-handoff.md"
---

# Handoff: session close — re-file at vercel-labs first, then D8 and the carries (2026-12-11, afternoon)

Replaces `2026-12-11-d-batch-merged-handoff.md` (closed by the PR that adds
this file): its task 1 landed — the operator merged the three D2 upgrade PRs
(#63, #29, #28) and the handoff itself, and everything this arc set out to
do is merged and verified. What remains is the wrong-repo correction the
operator flagged, one decision (D8), and small carries.

## 0. Start here

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all
npm run gates
```

While this handoff is still an open PR, main does not know it: work from
this branch until it merges. Read section 3, task 0 first — the operator
set it as the must-first of the session.

## 1. Done (verified this session, on main)

| Item | Evidence |
|---|---|
| All fourteen PRs of the arc merged | ten at 13:47-13:54Z + #63/#29/#28/#84 at 14:47-14:49Z, 2026-12-11 |
| skills 0.15.0 → **0.15.1** | #83, then #85 collected #84 (docs-only; consumers' pins stayed current — check-sources clean for them) |
| inquerito-casa 1.1.2 / viabilidade 1.1.1 deployed | runs 48796656127 / 48796542670: `smoke / smoke: success` both — the fix (#60/#24) proven live; the smoke gotcha closed forever |
| **Audit-quiet on main, all three repos** | `npm audit: 2 at or above high, 0 failing` — inquerito-casa, viabilidade, form-engine, verified on pulled mains 2026-12-11; the 2 are the known-accepted skills CLI chain |
| D2 allowlist live everywhere | `.github/security-audit.json` entries (`package: skills` + one tar id, expiry 2027-03-10) merged via #63/#29/#28 |
| Consumers fully in sync | skills 0.15.0 vendored + mwg 1.0.4; the fixed title parser is now live in every repo's hooks — the stray `-t` gotcha is retired family-wide |
| check-sources --all | exactly 2 problems: substack-dumper (ci-on-demand drift, awaiting the operator's word) + mnq openspec 2.2.0 (January, deliberate) |
| Local state tidied | all four checkouts on main, current, merged branches deleted |

## 2. Decisions for the operator

### D8. Where should the SheetJS export capability live? (carried, undecided)

The operator's position (2026-12-11): D4 as executed vendors SheetJS inside
viabilidade; the capability should instead be a shared tool ("in our
earcanjos/FORMs, an optional one") so the code is available for exports in
other repos, sites and apps.

- **A. `@earcanjos/form-xlsx`** (new package in form-engine, the form-pdf
  pattern): vendored SheetJS bundled into the package dist (npm cannot
  carry it — abandoned + advisories), a pure read/patch/write core plus a
  template-clone helper; DOM glue stays per app.
  Pros: importable anywhere; ONE vendoring point (update SheetJS once,
  release, consumers bump); audit-clean for consumers; versioned,
  tree-shakeable; symmetric with form-pdf (jsPDF) and form-zip (fflate).
  Cons: real package work; the "form-" name is a naming call
  (`@earcanjos/sheet` if non-form apps are the main consumers);
  viabilidade swaps its copy in a small follow-up PR.
- **B. Skill-only recipe.** Cheapest; but no importable code — every
  consumer re-vendors 1 MB and re-implements the flow. Does not meet the
  operator's stated goal.
- **C. Leave it local.** Zero work; the capability stays app-trapped.
- Recommended shape: **A + a thin web-pwa skill pointing at it**.
  Sequencing: viabilidade #27 is merged and the security fix is live, so
  D8 is a follow-up swap, not a redo.

### Carried small calls (unchanged)

- **D5** (SAFEGUARD_API_KEY): un-taken; default skip stands.
- **The tracked `.claude/skills/earcanjos-ci-on-demand` shim in
  viabilidade**: retire or leave (cosmetic).
- **substack-dumper's skills:upgrade**: still awaiting the word; it is
  half of check-sources' 2 problems.

## 3. Tasks to execute (in order)

0. **Re-file the tar reminder against vercel-labs/skills — the operator's
   explicit must-first.** mattpocock/skills#1579 was closed by upstream as
   misdirected: the npm `skills` CLI is published from
   **vercel-labs/skills**; mattpocock/skills only holds the skill files the
   CLI installs (their SCOPE.md).
   a. File the issue at vercel-labs/skills with the same verified facts:
      `skills` pins `tar ^7.5.22` (resolves 7.5.24); 22 high GHSAs cover
      `tar <= 8.0.1`; the fixed line is 8.1.x (latest 8.1.7); npm's only
      computed fix is the breaking `skills@1.8.0` downgrade. Link the
      closed #1579 as context.
   b. Update the three `.github/security-audit.json` D2 entry reasons to
      cite the new issue number (one line each, three tiny PRs — or fold
      each into the next PR in that repo). Reason and 2027-03-10 expiry
      unchanged.
   c. Correct `sources/mattpocock.md`: add the distinction (the CLI is
      vercel-labs/skills; this repo holds the skill files; file CLI bugs
      and advisories there). Our page's "skills-cli with prefix mattpocock"
      line fed the misdirection.
1. **Handoff index rebuild** (after THIS PR merges): `npm run records --
   collect --write`, its own PR. The drift is two handoffs deep (the
   d-batch close and this file are both absent from the README's rows).
2. **Release flow**: Release Please will offer releases collecting the
   upgrade merges (inquerito-casa, viabilidade — each deploys and smokes,
   wiring proven; form-engine's npm patch). Merge when ready; nothing to
   verify beyond the smoke rows turning green again.
3. **D8 once decided** (section 2): its own session; then the small
   viabilidade swap PR.
4. **mnq OpenSpec 2.2.0 → 2.3.0**: January or when the operator opens that
   repo (operator-set 2026-12-10). MNQ PRs otherwise at the agent's
   discretion, per the operator.
5. Optional, per operator: substack-dumper's upgrade; one by-hand
   `audit` tick when budget allows (the only registered-but-unproven
   wiring left); the skills repo self-hosting its own Security workflow.

## 4. Missing things we had forgotten

- **The wrong-repo lesson**: verify the PUBLISHING repo before filing
  upstream (the npm page's Repository link), not the repo our sources/
  page associates with the tool. #1579 burned a day of watch-time on the
  wrong tracker; task 0 repairs the record.
- **The Security workflow hand-tick never ran** (no budget — operator
  call): the local scripts ran before every push instead; the GitHub
  `workflow_dispatch` path stays unproven until one tick. The smoke path,
  by contrast, is proven twice.
- **The index drift** (task 1): every session read a stale Current row
  until #81; this handoff re-creates the drift by design.
- **form-engine's npm release** collects #27 + #28 (devDeps, patch) —
  no urgency, Release Please offers it.
- **The 2027-03-10 expiry watch** now rides the vercel-labs issue (task
  0a): at expiry, either upstream shipped the fix or the entries get a
  deliberate renewal.
- **Deliberate pins, informational**: fallow 3.53.0 here vs 3.56.0
  upstream (fallow-baseline pins it); mnq openspec 2.2.0 (January).
- **form-engine has no `needs-ci` label** — its PRs never carried one;
  convention differs per repo. Do not "fix" it.

## 5. Gotchas (durable)

- Before filing upstream issues, verify the publishing repo (npm's
  Repository field). The CLI is vercel-labs/skills; mattpocock/skills holds
  the skill files (their SCOPE.md says so; ours now will too).
- Never remove the `if: !cancelled() && needs.deploy.result ==
  'success'` guard on the smoke jobs: a skipped job anywhere upstream
  skips an unguarded dependent — the reason smoke never ran on 1.1.0/1.1.1.
  Both files document it inline.
- jsdom fires no image events (vitest 5): the images.test.ts stub and its
  comment record why; removing the stub re-creates hanging tests.
- Vendored SheetJS updates are manual by design: VENDOR.md records the
  source tarball, sha256, and the verification steps; never hand-edit;
  re-verify against the original template after any update.
- The D2 entries work only with the 0.15.0+ package-keyed matcher — all
  three repos have it; do not copy the entries into a repo whose vendored
  audit.mjs is older.
- Handoff conventions: a closed handoff's body is never edited (state
  lives in frontmatter); `records collect --write` rebuilds the index in
  a PR of its own; a handoff PR never edits the index README.
- Budget discipline (operator-set): private repos skip checks by design
  (`private:minimal`); form-engine is the public repo where CI runs free;
  SCA never auto-triggers (metered).
