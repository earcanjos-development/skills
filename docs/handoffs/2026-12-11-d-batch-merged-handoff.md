---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-11T14:15:00Z"
title: "the D-batch executed, merged and released (skills 0.15.0; inquerito-casa 1.1.2 and viabilidade 1.1.1 deployed with smoke PROVEN for the first time); D2 finished audit-quiet in three open PRs; D8 opened (the SheetJS export's real home)"
summary: "Operator merged all ten 2026-12-10 PRs 13:47-13:54Z on 2026-12-11 and cut releases: skills 0.15.0 (#83, includes the package-keyed audit allowlist #80), inquerito-casa 1.1.2 (#62, deployed, smoke/smoke SUCCESS - run 48796656127, the first smoke since the wiring existed), viabilidade 1.1.1 (#28, deployed, smoke SUCCESS - run 48796542670), form-engine #27 merged (vitest 5.1.2, npm release pending, devDeps only). D2 completed this session: skills:upgrade + mwg 1.0.4 + allowlist entries (package:skills + one tar id, reason citing mattpocock/skills#1579, expires 2027-03-10) in all three consumers - open PRs inquerito-casa#63, viabilidade#29, form-engine#28, each verified audit-quiet (2 at or above high, 0 failing). D8 opened per the operator: the SheetJS export capability now lives as a repo-local vendored file in viabilidade and should instead be a shared tool importable by other repos/sites/apps - options and pros/cons inside. Carry list: index rebuild after this PR, substack-dumper's upgrade (still no word), mnq OpenSpec (January or on-open), D5 un-taken, the tracked ci-on-demand shim in viabilidade, the never-ticked Security workflow (only unproven wiring left), form-engine npm patch release."
keywords: ["D2 allowlist", "package-keyed allowlist", "skills 0.15.0", "skills:upgrade", "mwg 1.0.4", "smoke proven", "release smoke", "SheetJS", "vendored", "D8", "form-xlsx", "audit-quiet", "substack-dumper", "mnq OpenSpec", "index rebuild"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Section 2 is the operator's (D8 is the big one). Section 3 is executable in order; task 1 (merge the three upgrade PRs) comes first because the D2 entries ride in them."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "tasks 1-3 landed: the operator merged the three D2 upgrade PRs (#63/#29/#28) and this handoff; audit-quiet verified on all three mains (2 at or above high, 0 failing); skills released 0.15.0 then 0.15.1; smoke proven twice. Carried to the successor: the vercel-labs re-file (the operator's must-first - #1579 was misdirected and closed by upstream), D8, the index rebuild, mnq, substack-dumper"
moved_to: "docs/handoffs/2026-12-11-tar-refile-and-remainder-handoff.md"
---

# Handoff: the D-batch landed; what remains is D8 and small carries (2026-12-11)

Replaces `2026-12-10-security-rollout-complete-handoff.md` (closed by the
PR that adds this file): every decision in its section 2 that the operator
took was executed, and the operator merged all ten PRs and cut releases
on 2026-12-11 (13:47-13:54Z).

## 0. Start here

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all
npm run gates
```

While this handoff is still an open PR, main does not know it: work from
this branch until it merges. The immediate queue is the three consumer
upgrade PRs (section 3, task 1).

## 1. Done (the whole arc, merged and live)

| Item | Evidence |
|---|---|
| All ten 2026-12-10 PRs merged by the operator | 13:47-13:54Z, 2026-12-11; squash commits on each main |
| skills 0.15.0 released | #83; includes the package-keyed audit allowlist (#80), the handoff index rebuild (#81), discoverability + llms.txt (#82) |
| inquerito-casa 1.1.2 released + deployed | #62; run 48796656127: 4 workers deployed, **smoke/smoke: success** — the first smoke run since the job existed; the smoke fix (#60) proven live |
| viabilidade 1.1.1 released + deployed | #28; run 48796542670: deploy + **smoke: success** — the mirror fix (#24) proven live |
| wrangler 4.173.0 + workerd 1.20261208.1 approvals | #61 (inquerito-casa), #26 (viabilidade) — the miniflare/wrangler/ws family cleared |
| vendored SheetJS 0.20.3 | viabilidade #27 — npm xlsx (abandoned, GHSA-4r6h + GHSA-5pgg) removed; round-trip proven against the original VIABILIDADE MENTORIA.xlsx; VENDOR.md records source + sha256 + the manual update path |
| vitest 3 → 5.1.2 | form-engine #27 — 407/407; the 3 image tests were accidental-green on jsdom (error event on v3, nothing on v5) and are now deterministic |
| D6 (2.5 MB unprefixed mwg leftover) deleted; .claude shims are local | viabilidade #25; skills #82 ignores .claude/ |
| Upstream tar reminder filed | mattpocock/skills#1579 (skills pins ^7.5.22; advisories hit tar <=8.0.1; fixed line 8.1.x) |
| **D2 completed (this session)** | skills:upgrade to 0.15.0 + mwg 1.0.4 + allowlist entries in all three consumers — open PRs inquerito-casa#63, viabilidade#29, form-engine#28, each verified `npm audit: 2 at or above high, 0 failing` |
| Budget discipline held | zero Actions spend by the agent all session; the releases the operator ran were the only workflows; form-engine is public (CI free, runs by design) |

## 2. Decisions for the operator

### D8. Where should the SheetJS export capability live? (opened by the operator, 2026-12-11)

The operator's position: D4 as executed vendors SheetJS *inside
viabilidade* — the capability should instead be a shared tool ("in our
earcanjos/FORMs, an optional one") so the code is available for exports
in other repos, sites and apps.

- **A. `@earcanjos/form-xlsx`** (new package in form-engine, the
  form-pdf pattern applied to spreadsheets): vendored SheetJS bundled
  into the package dist (npm cannot carry it as a dependency — abandoned
  + advisories), a pure core API (read a workbook from bytes, patch
  cells, write; a template-clone helper for the viabilidade flow), DOM
  glue stays per app.
  Pros: importable by any repo/site/app; ONE vendoring point (update
  SheetJS once, release, consumers bump a version); audit-clean for
  consumers (nothing flagged in their lockfile); versioned and
  tree-shakeable; matches the family's export symmetry (form-pdf wraps
  jsPDF, form-xlsx wraps SheetJS).
  Cons: real package work (API design, tests, publish); the "form-" name
  for a generic spreadsheet tool is a naming call (alternatives:
  `@earcanjos/sheet`); viabilidade swaps its vendored copy in a small
  follow-up PR (one import line, delete the vendored file, add the dep).
- **B. Skill-only** (a web-pwa recipe documenting the viabilidade
  pattern).
  Pros: cheapest; "optional" via skills-lock.
  Cons: no importable code — every consumer re-vendors 1 MB and
  re-implements the patch flow; N manual update paths; does not meet the
  operator's "code available to other repos".
- **C. Leave it viabilidade-local.** Pros: zero work. Cons: the
  capability stays app-trapped; the next app re-does it.
- Recommended shape: **A, with a thin skill pointing at it** (the skill
  says when to reach for it and how to install it; the package carries
  the code). Sequencing: viabilidade #27 is already merged and the
  security fix is live — D8 is a follow-up, not a redo; the swap is
  small whenever the package exists.

### D5. SAFEGUARD_API_KEY — still un-taken

Default (skip) stands; the sca job fails fast with its instruction, by
design. Add the secret only if the metered deep scan is wanted.

### The tracked `.claude/skills/earcanjos-ci-on-demand` shim in viabilidade

Committed by an earlier PR, before this session's "shims stay local"
policy (the security-audit shim is gitignored instead). Retire it (one
deletion PR) or leave it. Cosmetic; operator call.

### substack-dumper's skills:upgrade

Still no word. Its drift is the ci-on-demand title-parser fix only. One
command + one PR when the word comes; it can ride with any session.

## 3. Tasks to execute (in order)

1. **Merge the three upgrade PRs** — inquerito-casa#63, viabilidade#29,
   form-engine#28. They carry the D2 entries; after each merge that
   repo's `node .agents/skills/earcanjos-security-audit/scripts/audit.mjs
   check` prints `0 failing`, and `check-sources --all` drops to the two
   deliberate tool-drift lines (mnq openspec, fallow pin). Then in each
   consumer: `git pull && npm ci` to resync the vendored skills on disk.
2. **Handoff index rebuild** (after this PR merges): `npm run records --
   collect --write`, its own PR — this file makes the README's Current
   row stale the moment it lands.
3. **Release flow**: the three merges are `chore:`; Release Please
   collects them into the next release PR per repo; merging those
   deploys and smokes again (cheap, expected, each smoke run now works).
   form-engine's vitest bump rides its next npm patch release.
4. **D8 once decided** (section 2): the package work is its own session;
   then the viabilidade swap PR (one import line + delete the vendored
   copy + add the dependency).
5. **mnq OpenSpec 2.2.0 → 2.3.0**: January, or whenever the operator
   opens that repo (operator-set 2026-12-10). MNQ PRs otherwise at the
   agent's discretion, per the operator.
6. Optional, per operator: substack-dumper's upgrade (D2's sibling fix
   for its hook); one by-hand `audit` tick (Actions > Security) when
   budget allows — it is the only registered workflow never exercised
   end-to-end; the skills repo self-hosting its own Security workflow
   (cheap symmetry, still an open call).

## 4. Missing things we had forgotten

- **The Security workflow hand-tick never ran** (no budget — operator
  call, 2026-12-10). The local scripts ran before every push instead,
  which is the designed local-first usage; but the GitHub-side
  `workflow_dispatch` path stays unproven until one tick. The smoke
  path, by contrast, is now PROVEN live twice.
- **The successor-handoff index drift** (task 2): every session read a
  stale Current row until #81 landed; this handoff re-creates the drift
  by design — rebuild after merge.
- **form-engine has no `needs-ci` label** — its PRs never carried one
  (#22, #26, #27); convention differs per repo. Do not "fix" it.
- **Deliberate pins, informational only**: fallow 3.53.0 here vs 3.56.0
  upstream (earcanjos-fallow-baseline pins it); mnq's openspec 2.2.0 vs
  the 2.3.0 pin here (scheduled January).
- **The 2027-03-10 expiry watch**: the D2 entries expire then; the review
  is either upstream shipping the fix (watch mattpocock/skills#1579) or
  a deliberate renewal.
- **form-engine's npm release** carries #27 (devDependencies only —
  patch): no urgency, Release Please will offer it.

## 5. Gotchas (durable)

- The consumers' local title-parser hooks run the FIXED vendored copy
  only after the upgrade PRs merge; until then keep `gh` commands free
  of stray `-t` text, or use `--body-file`.
- Never remove the `if: !cancelled() && needs.deploy.result ==
  'success'` guard on the smoke jobs: `release-as` always skips on push
  events and a skipped job anywhere upstream skips an unguarded
  dependent — the reason smoke never ran on 1.1.0/1.1.1 (both files now
  document this inline).
- jsdom fires no image events (vitest 5): the images.test.ts stub and
  its comment record why; a "cleanup" that removes the stub re-creates
  hanging tests.
- Vendored SheetJS updates are manual by design: VENDOR.md records the
  source tarball, sha256 and the verification steps; never hand-edit
  the vendored file; re-verify against the original template after any
  update.
- The D2 entries work only with the 0.15.0 package-keyed matcher: do not
  copy them into a repo whose vendored audit.mjs is older (the old
  matcher matches ids only — the `package` entry would be inert).
- Handoff conventions: a closed handoff's body is never edited (status
  lives in frontmatter); `records collect --write` rebuilds the index in
  a PR of its own; a handoff PR never edits the index README.
- Budget discipline (operator-set): private repos skip checks by design
  (`private:minimal`); form-engine is the public repo where CI runs
  free; SCA never auto-triggers (metered).
