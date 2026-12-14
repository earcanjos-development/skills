# Handout: the D8 session, 2026-12-11

> **Historical document (2026-12-14).** This briefing predates the unified
> record format (ADR 0018). The live record is the handoff index
> ([`docs/handoffs/`](./handoffs/README.md)); this file is kept as written,
> not updated.

Person-facing summary and decision menu. The agent-facing state is the
d8-executed handoff
([docs/handoffs/2026-12-11-d8-executed-handoff.md](./handoffs/2026-12-11-d8-executed-handoff.md),
the Current row in the handoff index); every claim below is verified on
main. Ten PRs merged this session, all gates green, zero unforced
external effects.

## All the things done (merged, gates green)

| PR | Repo | What |
|---|---|---|
| #31 | form-engine | `@earcanjos/form-xlsx` (D8-A): vendored SheetJS 0.20.3 — official cdn.sheetjs.com tarball, sha256 `8dc73fc3…`, byte-identical to viabilidade's copy (`1a0fb062…`) — behind a typed read/patch/write core plus `cloneTemplateWorkbook`. 7 round-trip tests; `npm run ci` green locally and on GitHub; all four release places wired; `npm pack --dry-run` shows the published layout resolving `dist` into the shipped `vendor/`. |
| #33 | form-engine | Skills upgrade: the audit-setup self-host acceptance (below) taken by the consumer. |
| #93 | skills | `xlsx-export`, the eighth web-pwa skill, pointing at the package: clone the styled template, patch input cells, never the abandoned npm `xlsx`. README counts 7 → 8. |
| #91 | skills | The skills repo self-hosts its own Security workflow, and `audit-setup.mjs` now accepts exactly one variant per repo (consumer `.agents` path here means the source path there, and either one in the other repo is drift) — with tests. The by-hand audit tick is proven twice: skills run 48883118098 (12 s) and form-engine run 48883127083 (15 s, real lockfile, 2 allowlisted findings passing). |
| #155 | substack-dumper | The leftover uncommitted index rebuild (transport-17 current), its own PR per convention. |
| #156 | substack-dumper | `skills:upgrade` to 253eec4 — picks up the ci-kind `-t` standalone-flag title fix. Full local gates: pytest 1008 passed / 0 failed, coverage 89.9%. |
| #31 | viabilidade | Skills upgrade (audit-setup self-host acceptance). |
| #66 | inquerito-casa | Skills upgrade (audit-setup self-host acceptance). Full `npm run ci`: 838/838 tests, typecheck, 4-brand build, fallow clean. |
| #94 | skills | The d8-executed handoff (Current), closing the closeout handoff. |
| #95 | skills | The handoff index rebuild (d8-executed current). |
| #34 | form-engine | The compounded learning: the vendored-package layout pattern under `docs/solutions/architecture-patterns/`, plus the repo's first `CONCEPTS.md` (three seeded entries). Grounded, validated, docs-only. |

Estate after all of it: all five repos clean on synced main; check-sources
down to **1 problem (mnq, January's item)**; skills tests 106/106, records
0 problems; the only open PRs anywhere are the two release PRs below.

## Things that are missing (each one gated on you)

1. **The form-engine release merge** — PR #32 (`chore: release main`,
   0.5.0) carries `@earcanjos/form-xlsx`'s first release. Merging it
   publishes the seven existing packages and fails only for form-xlsx,
   which cannot be created by trusted publishing.
2. **form-xlsx's first publish** — after that failure, from your
   npm-logged-in terminal (this machine has no npm session: `npm whoami`
   returns E401):
   - in form-engine: `npm publish --workspace packages/form-xlsx --provenance=false`
   - in the skills repo: add form-xlsx to `sources/npm-packages.json`,
     then `node scripts/npm-trust.mjs --apply`
   - then re-run the failed publish job (an agent can do that with
     `gh run rerun <run-id> --failed`)
3. **The skills release merge** — PR #92 (`chore(main): release 0.16.0`):
   the security self-host plus the xlsx-export skill.
4. **The viabilidade swap** — the only implementation work left, and it
   follows form-xlsx landing on npm: `npm install @earcanjos/form-xlsx@^0.5.0`,
   rewire `src/client/excel.ts` onto the package's functions, delete
   `src/vendor/xlsx/`, then gates + a manual export/import round trip.
   A small PR; an agent runs it end to end once npm resolves.
5. **mnq OpenSpec 2.2.0 → 2.3.0** — January, or whenever you open that
   repo. The one check-sources problem.
6. **The 2027-03-10 expiry watch** — rides vercel-labs/skills#2947: at
   expiry either upstream shipped a release carrying the fix (bump the
   pin, re-run audit, the allow entries retire) or the entries get a
   deliberate renewal.
7. Standing skips, unchanged: D5 (SAFEGUARD_API_KEY) stays skipped; the
   viabilidade tracked-shim question stays cosmetic; your own 0.4.0
   validation note is still carried — if it covered anything beyond the
   npm publishes, say so and it gets recorded.
8. Optional, on your word: the Security audit tick on inquerito-casa and
   viabilidade (private minutes; their local audit-quiet is green and
   the same code path form-engine's tick proved).

## The possible PRs (the decision menu)

- **form-engine #32** — merge when you want 0.5.0 out; the first-publish
  dance (above) is part of it. Unblocks the viabilidade swap, which is
  the last implementation work in D8's arc.
- **skills #92** — merge when you want 0.16.0 out; no follow-ups beyond
  the release itself.
- **The viabilidade swap** — becomes possible the moment form-xlsx is on
  npm; everything else in D8-A is already done.
- Nothing else is open, anywhere. mnq is January; the expiry watch is
  calendar-bound.

## Context

- **Why the releases are still open**: you said not yet, and the repo
  rules hold releases for you ("Ask before merging the release PR" —
  form-engine's AGENTS.md). Both release PRs are green and ready.
- **Why the first publish needs your terminal**: this machine's npm
  session is absent (E401), and the one-by-hand publish plus the
  npm-trust apply are authenticated actions. Everything around them —
  watching the job fail with the instruction, re-running it after your
  two commands, shipping the swap PR — is agent-executable.
- **What the session compounded**: the vendored-package layout learning — why form-xlsx's module sits in `src/` so one relative specifier resolves from both source and built modes, and the checksummed VENDOR.md discipline — landed as form-engine #34: `docs/solutions/architecture-patterns/vendoring-a-dead-npm-library-into-a-workspace-package.md`, plus the repo's first `CONCEPTS.md` (source condition, linked version, umbrella package), every claim grounded and validated.
- **What it deliberately did not compound**: the SheetJS usage traps
  (a sheet without `!ref` serializes empty; style-class metadata
  survives only a `cellStyles` read) already live in the xlsx-export
  skill and the package's test comments — the artifacts explain them;
  the gh label/merge-silence traps are recoverable from their own error
  messages and the human-pr step 8 rule. The one learning that nothing
  in the tree explains — why form-xlsx's source sits in `src/` when
  every sibling keeps its module at the package root, the
  one-specifier-two-modes layout behind a vendored library — is the one
  being compounded.

## Resume of the session

Started from the closeout handoff's menu (only operator-gated carries
left). You picked D8 = A and both quick carries. The session then ran,
in order: the Security carry turned out to be wire-then-prove (the
skills repo had no Security workflow at all — self-hosted it, taught
`audit-setup.mjs` the mode-exclusive acceptance, dispatched the audit
tick on the skills repo and, free, on form-engine, both green);
substack-dumper got its leftover index rebuild plus the skills upgrade
with full Python gates; then the D8 build itself — a background survey
of form-engine's package pattern and viabilidade's vendored SheetJS
produced the spec, the tarball was downloaded and sha256-verified
against VENDOR.md, the package was built with a generated-template
round-trip test suite (two real SheetJS traps found and fixed on the
way: `!ref` and `cellStyles`), wired into all four release places, and
merged with gates green twice; the xlsx-export skill followed; the
session closed with the three consumer lock upgrades (my security-audit
change had made them stale), the d8-executed handoff, and its index
rebuild. One release-merge question was put to you; you deferred it and
asked for this handout and the compounding run instead — the compounding
run landed as form-engine #34. Both release
PRs remain open, exactly as you left them.
