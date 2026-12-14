---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-11T22:40:00Z"
title: "D8 executed as A: @earcanjos/form-xlsx is on form-engine main (release PR open, first publish pending); the skills repo self-hosts its Security workflow with the audit tick proven; substack-dumper and all three consumer locks upgraded; check-sources is down to mnq"
summary: "The operator took D8 as A and the whole carry executed in one session. @earcanjos/form-xlsx landed as form-engine #31: vendored SheetJS 0.20.3 (tarball sha256 verified, byte-identical to viabilidade's copy), a typed read/patch/write core plus cloneTemplateWorkbook, 7 round-trip tests, all four release places wired, npm run ci green locally and on GitHub. The eighth web-ppa skill, xlsx-export, landed as skills #93 pointing at it. The skills repo self-hosts its own Security workflow (skills #91: audit-setup accepts exactly one variant per repo, mode-exclusive) and the by-hand audit tick is proven twice - the skills run (48883118098, 12s) and form-engine's consumer wiring (48883127083, 15s, real lockfile, 2 allowlisted findings passing). substack-dumper: #155 rebuilt the leftover index, #156 upgraded the lock to 253eec4 with full local gates. All three consumers took the audit-setup change (form-engine #33, viabilidade #31, inquerito-casa #66); check-sources --all is 1 problem (mnq, January's item). Two release PRs wait on the operator: form-engine #32 (0.5.0, carries form-xlsx - its FIRST PUBLISH is the documented one-by-hand dance) and skills #92 (0.16.0). After form-xlsx is on npm, the viabilidade swap PR is the only implementation work left."
keywords: ["D8-A", "form-xlsx", "vendored SheetJS", "xlsx-export skill", "security self-host", "audit tick proven", "first publish", "release PRs", "viabilidade swap", "mnq January"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Two release PRs wait on the operator: form-engine #32 (0.5.0 - @earcanjos/form-xlsx rides it, and its first publish needs the documented one-by-hand dance) and skills #92 (0.16.0). After form-xlsx is live on npm, the viabilidade swap PR is the only implementation work left. Run the start block, confirm the state, then ask which release to merge."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "done: every PR it names merged; the 2026-12-12 hucre release session handout supersedes it as the current entry point"
moved_to: "docs/HANDOUT-2026-12-12-hucre-release-session.md"
---

# Handoff: D8 executed, the security tick proven, the estate clean (2026-12-11, night)

Closes `2026-12-11-closeout-and-carries-handoff.md`. Its section 3 ran to
empty: the operator picked D8 = A plus both quick carries, and everything
executable without them is done again.

## 0. Start here

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all
npm run gates
```

Nothing is executable without the operator. The two release PRs are the
gate; the viabilidade swap follows the one that publishes form-xlsx.

## 1. Done (verified this session, on main)

| Item | Evidence |
|---|---|
| D8 = A, executed | form-engine #31 merged: `@earcanjos/form-xlsx`, vendored SheetJS 0.20.3 (tarball sha256 `8dc73fc3...` verified against viabilidade's VENDOR.md; `xlsx.mjs` byte-identical, sha256 `1a0fb062...`), read/patch/write core + `cloneTemplateWorkbook`, 7 tests incl. the clone-patch-write-read round trip; `npm run ci` green twice (local + GitHub verify); `npm pack --dry-run` shows dist resolving to the shipped `vendor/` |
| The skill | skills #93 merged: `xlsx-export`, the eighth web-pwa skill, pointing at the package; README counts 7 -> 8; inquerito-casa's setup row now says "7 web-pwa (not xlsx-export)" |
| Security self-host + the tick | skills #91 merged: `audit-setup.mjs` accepts exactly one workflow variant per repo (consumer `.agents` path or self-hosted source path - either one in the other repo is drift), the skills repo carries its own `security.yml` + `security-audit.json`; the by-hand audit tick proven: skills run 48883118098 (12s) and form-engine run 48883127083 (15s, real lockfile, 2 allowlisted findings passing). inquerito-casa and viabilidade remain unticked by choice (private minutes; their local audit-quiet is green, same code path) |
| substack-dumper | #155 (the leftover uncommitted index rebuild) and #156 (skills:upgrade to 253eec4 - the ci-kind `-t` title fix) merged; full local gates (pytest 1008/0, coverage 89.9%) |
| The three consumers upgraded | form-engine #33, viabilidade #31, inquerito-casa #66 - all locks at latest skills main, `audit-setup.mjs check` prints "matches the template" in each; check-sources --all is 1 problem (mnq) |
| Repos clean | zero open PRs everywhere except the two release PRs; all checkouts on synced main; skills tests 106, records 0 problems |

## 2. Decisions for the operator

- **D8 is taken** (A, this session): recorded here and in the PR bodies.
  What is left of it is sequencing, not deciding: merge the releases,
  publish form-xlsx once by hand, then the viabilidade swap.
- **D5** (SAFEGUARD_API_KEY): skip stands. The viabilidade tracked-shim
  question stays cosmetic. The operator's own 0.4.0-validation note
  still carried: say what it covered beyond the npm publishes, if
  anything, and it is recorded.

## 3. Tasks to execute (all operator-gated)

0. **Merge the two release PRs** when ready: form-engine #32
   (`chore: release main`, 0.5.0 - carries `@earcanjos/form-xlsx`) and
   skills #92 (`chore(main): release 0.16.0`). The form-engine merge
   publishes every package except form-xlsx, which fails with the
   first-publish instruction: publish it once by hand
   (`npm publish --workspace packages/form-xlsx --provenance=false`),
   add it to `sources/npm-packages.json` here, run
   `node scripts/npm-trust.mjs --apply`, then re-run the failed job
   (packages/README.md documents the dance; the trusted-publisher
   activation learning is in form-engine
   docs/solutions/workflow-issues/npm-trusted-publisher-activation.md).
1. **The viabilidade swap** after `@earcanjos/form-xlsx` is on npm
   (0.5.0): `npm install @earcanjos/form-xlsx@^0.5.0`;
   `src/client/excel.ts` imports the package
   (`cloneTemplateWorkbook`, `readWorkbook`, `setCell`,
   `setFormulaCell`, `invalidateFormulaResults`, `downloadWorkbook`,
   `decodeCell`, `encodeRange`, the WorkBook/WorkSheet types); delete
   `src/vendor/xlsx/`; `npm run ci` plus a manual export + import
   round trip in the built app. A small PR, its own session or the
   tail of the release session.
2. **mnq OpenSpec 2.2.0 -> 2.3.0**: January, or when the operator opens
   that repo. The one check-sources problem left.
3. **The 2027-03-10 expiry watch** rides vercel-labs/skills#2947:
   at expiry, either upstream shipped a release carrying #2965 (then
   bump the skills pin, re-run audit, the allow entries retire) or the
   entries get a deliberate renewal.

## 4. Missing things we had forgotten

- **A sheet without `!ref` serializes empty**: SheetJS's writer honors
  `!ref`, and `book_append_sheet` does not set it - viabilidade's
  buildWorkbook sets it by hand for that reason, and the form-xlsx test
  fixture needed it too.
- **Style-class metadata survives only a `cellStyles` read**: `!cols`,
  cell styles and the like repopulate only with `cellStyles: true` -
  that is the template-clone option; plain reads compare values.
- **`export type {...} from` does not bind names locally**: the
  signatures that use those types need their own `import type` too;
  vitest (esbuild) never notices, `tsc -b` does.
- **Vendoring a minified bundle into a package**: add the vendor dir to
  `.fallowrc.json` `ignorePatterns`; the audit's diff-risk will still
  warn about the bundle's own `eslint-disable` comments - verdict warn,
  gates pass, that is inherent.
- **form-engine's heavy-dep rule has two shapes**: a normal npm dep
  (jspdf, fflate) when the library is alive on npm; vendored in-package
  with VENDOR.md when it is not (form-xlsx is the first vendored one -
  npm `xlsx` stopped at 0.18.5 in 2022 with open advisories).
- **gh api label calls need `--input -` with a JSON body**: `-f
  labels='[...]'` sends a string and 422s.
- **Trust the merge API's response, not the silence**: one squash-merge
  printed nothing and the immediate `git pull` looked stale; `.merged:
  true` (or a re-fetch) settles it - GitHub's propagation can trail the
  200.

## 5. Gotchas (durable)

- Before any upstream filing: verify the publishing repo (npm's
  Repository field) and search the tracker for an existing issue.
- Use REST for gh PR mutations on these repos (the GraphQL projectCards
  path fails); labels via `gh api --input -`.
- Handoff PRs are `chore:` (AGENTS.md); the PR title check will not stop
  you from picking the wrong type.
- Never remove the `if: !cancelled() && needs.deploy.result ==
  'success'` guard on the smoke jobs.
- jsdom fires no image events (vitest 5): the images.test.ts stub stays.
- Vendored SheetJS updates are manual by design (VENDOR.md: tarball,
  sha256, verification steps); never hand-edit. The form-engine and
  viabilidade copies stay byte-identical until the swap deletes the
  viabilidade one.
- The D2 allowlist entries work only with the 0.15.0+ package-keyed
  audit.mjs matcher; all locks are at latest main now.
- Handoff conventions: a closed handoff's body is never edited (state
  lives in frontmatter); `records collect --write` rebuilds the index in
  a PR of its own; a handoff PR never edits the index README.
- Budget discipline: private repos skip checks by design
  (`private:minimal`); form-engine is the public repo where CI runs
  free; SCA never auto-triggers (metered); the Security audit tick is
  the sanctioned manual run on any of them.
