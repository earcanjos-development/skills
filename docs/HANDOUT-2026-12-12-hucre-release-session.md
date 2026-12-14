---
title: "The hucre release session: 0.5.0 live, the vendored SheetJS retired end to end — next steps, done, missing, and the xlsx/lib/test lessons banked"
date: 2026-12-12
session: hucre-release (continuation of D8)
---

# Handout: the hucre release session, 2026-12-11/12

> **Historical document (2026-12-14).** This briefing predates the unified
> record format (ADR 0018); its still-open items are carried in
> [`docs/handoffs/2026-12-14-wave-2-records-and-scripts-handoff.md`](./handoffs/2026-12-14-wave-2-records-and-scripts-handoff.md).
> The live record is the handoff index; this file is kept as written, not
> updated.

Person-facing summary, next-step menu and lessons. The agent-facing trail
lives in the PR bodies (form-engine #35, viabilidade #32, skills #97/#98)
and the release's own logs; every claim below is verified on main or on
npm. This handout supersedes the D8 one as the current entry point.

## Next steps (the ordered menu)

1. **Merge the open PRs** — viabilidade #32 (the engine swap; its
   body carries the built-app round-trip evidence and the known
   limitation), skills #92 (the 0.16.0 release PR, the D8 menu's carry:
   the security self-host plus the xlsx-export skill), skills #97 (the
   trusted-publishers entry), skills #98 (the xlsx-export skill rewrite)
   and this handout's PR #99. All green.
2. **viabilidade's release + deploy** follows its #32 merge (its release
   PR appears; the deploy rides the release merge, per deploy-on-release).
3. **The three consumer lock upgrades** (inquerito-casa, viabilidade,
   form-engine): ~4 commits behind skills main now, and #98's rewritten
   skill makes them worth taking.
4. **Decide the import-compare follow-up**: stamp the mapping's per-cell
   formulas on export (the app's model already carries them — the round
   trip becomes self-consistent and engine-independent), or wait for
   hucre's shared-member expansion upstream (behind the Jan-7 rule).
5. **The cleaning conversation** (the journal-repo decision) — then the
   move PR and the records-tooling repoint.
6. **Jan 7 and after**: the external review batch (matt's, unlearn, mwg),
   the fallow 3.57 bump, the hucre shared-formula upstream note.
7. mnq when January opens it; the 2027-03-10 expiry watch rides
   vercel-labs/skills#2947.

## All the things done (verified)

- **The 0.5.0 release is fully live.** form-engine #35 (the hucre engine
  swap, vendored blob deleted, package 4.7 kB / 7 files) and the release
  PR #32 merged; every package tagged, released and gated; the siblings
  published by the wave; **@earcanjos/form-xlsx@0.5.0 hand-published**
  (the npm 2FA click); its trusted publisher set via the npm UI —
  `npm-trust` reports 9/9 ok — and the wave rerun went green on the
  registry's own "already on npm" guard line.
- **viabilidade #32**: `src/client/excel.ts` on the package's async
  preservation API, `src/vendor/xlsx/` deleted (−29,701 lines), gates
  green, and the built-app round trip driven headless before merge: the
  export produces a 110,648-byte file — real DOM value in C7, E8's formula
  kept with its cached result dropped, **all 17 shared-formula groups
  intact, the five images aboard, `fullCalcOnLoad` set** — imported back,
  every non-formula cell matches the model.
- **skills #97 + #98**: the trusted-publishers list entry, and the
  `xlsx-export` skill rewritten to the shipped API (the live reference
  consumer is viabilidade's excel.ts).
- The RULE stands recorded: no PRs against external repos or skills until
  after 2026-01-07; the cleaning comes after this arc. The arc is done.

## Things that are missing (each gated)

- The merges above (operator).
- viabilidade's release + deploy (after its merge).
- The consumer lock upgrades (after the skills merges).
- The import-compare decision (operator: mapping-stamp vs upstream).
- The journal-repo decision (operator's open design question).
- mnq (January); the expiry watch (2027-03-10).
- After Jan 7: external skills, fallow 3.57, the hucre upstream note.
- Trivial: a leftover `python3 http.server` on :8123 — harmless, kill at
  leisure (the kill commands kept flaking the tool; see lesson 18).

## The skills-repo check (the "30 commits behind" complaint)

Checked fresh: the local skills checkout is **synced, 0 behind
origin/main** (at 02e336e). The consumers' locks sit ~4 commits behind
skills main — pinned at the 253eec4 era; the drift is #93 (the
xlsx-export skill), #94/#95/#96 (the handoff machinery), with **no
per-skill folder drift** (check-sources still reports exactly one
problem: mnq's OpenSpec). The "30 commits" complaint does not match this
checkout — likely a stale clone elsewhere; the actionable piece is the
lock upgrades, not a pull here.

## The lessons this session banked

### The engine (hucre vs the vendored SheetJS)

1. **SheetJS CE silently loses floating images** on the clone-patch-write
   flow and writes uncompressed by default: 3,133,027-byte exports from a
   103 KB template, and the vendored bundle itself was 1,008,308 bytes.
   The viabilidade export had been shipping without its five images.
2. **hucre's preservation path** (`openXlsx` → `saveXlsx`) copies every
   part it does not model byte-for-byte: images, media, theme and printer
   settings survived the real template's round trip; sheets and styles
   regenerate (style ids re-index, content identical).
3. **`openXlsx` reads styles only with `readStyles: true`** (hucre's own
   typings call it out, #600) — that one option is why
   `cloneTemplateWorkbook` exists as a named helper instead of a plain
   read.
4. **The recalc contract**: null-assign `value`/`formulaResult` on
   formula cells; the writer emits `<f>` without `<v>` plus
   `<calcPr fullCalcOnLoad="1"/>` — Excel's official recompute mechanism,
   cleaner than SheetJS's delete-`v` hack.
5. **Plain unstyled cells carry no cells-Map entry on read** — they live
   only in the dense `rows` grid; post-save assertions for plain values
   must query the grid, not the Map (cost one test iteration).
6. **hucre's authoring path never writes cached formula values** — a
   fixture that needs a stale cached result seeds it in memory through
   `setFormulaCell`'s recompute hint.
7. **hucre's reader does not expand shared-formula members**
   (`<f t="shared" si="…"/>`): members read back as their cached values;
   masters and plain formulas read fine. viabilidade's import-compare
   therefore reports the 30 projection-ladder cells as `=formula vs
   number` rows on the app's own exports. The exported FILE is correct —
   17/17 shared groups intact, Excel expands and recalculates them
   natively. Found by driving the built app headless **before** merge:
   the one case the package-level spike could not see.
8. **TS 5.7+ typed-array generics**: `Uint8Array<ArrayBufferLike>` does
   not satisfy the DOM's `BlobPart` — fix with an explicit
   `new ArrayBuffer` + `set` copy, no casts, no suppressions.

### The publish pipeline

9. **Trusted publishing cannot create a package**: hand-publish the
   first release, then the config (bound to repo + workflow +
   environment, explicitly `npm publish`-allowed — npm defaults new
   configs to stage-only since 2026-09-03) owns every later publish. The
   wave rerun's own OIDC attempt validates the config, so the documented
   2-day activation window was moot here.
10. **The registry's processing window**: `npm view` 404s for minutes
    after a successful publish — the metadata index lags the write. The
    verdict is the publish's own `+ name@version` line; npm-trust's
    exists-check hits the same lag, so wait it out before `--apply`.
11. **npm write-2FA has no headless path**: non-TTY dies with a masked
    URL; in a TTY (tmux) with `BROWSER=true`, npm prints the real link
    and polls ~5 minutes. One browser approval ticking **"skip 2FA for
    5 minutes"** covers the publish AND the npm-trust calls in the same
    window. Links expire fast — present them fresh, click fast.

### The tooling around it

12. **gh PR mutations must be REST on these repos** — `gh pr edit` dies
    on the GraphQL projectCards deprecation (the estate's gotcha,
    re-confirmed); `gh api repos/…/pulls/N -X PATCH -F body=@file`
    works.
13. **`gh pr merge --squash --delete-branch` can strand the local
    checkout** on the deleted branch ("no such ref was fetched") —
    recover with `git switch main && git pull && git branch -D …`.
14. **The ci-on-demand label race**: a PR opened before its kind label
    gets a skipped CI run that posts a placeholder failing `ci-result`;
    the label's run supersedes it. Do not panic at the first red.
15. **Pipe-masking in gate chains**: `cmd | tail` makes an `&&` chain
    continue on failure — run gates bare or with pipefail.
16. **Headless built-app acceptance** (agent-browser): `download '#sel'
    path` captures anchor-click downloads, `eval` extracts rendered
    tables — minutes to verify the whole DOM wiring, and it is what
    caught lesson 7 before merge.
17. **The estate's own scripts and learning docs already encode the
    wisdom** — npm-trust.mjs's 2FA dance, the workflow's processing-window
    guard, the trusted-publisher learning doc. Read them before
    improvising: every trap this session had a note somewhere.
18. **Tool flake**: process-kill commands (`pkill`/`kill`) died on a
    `ChildProcess.kill` tool error three times; short single-purpose
    commands survived. The leftover :8123 server is the harmless residue.

## Context

The session opened on the fear that adopting hucre would "do the work
twice". The architecture settled it: the viabilidade swap targets
form-xlsx's own API, engine-agnostic, so it happened exactly once —
against the final engine. The old handout (`HANDOUT-2026-12-11-d8-session`)
and the handoff index remain the record of their sessions; this handout
is the current entry point until the journal-repo decision moves the
layer.
