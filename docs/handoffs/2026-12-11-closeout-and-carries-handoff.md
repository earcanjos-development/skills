---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-11T17:10:00Z"
title: "the tar-refile arc is closed with zero external footprint (vercel-labs#2947 cited everywhere, fix already merged upstream); form-* 0.4.0 live on npm and inquerito-casa is on it; every remaining task needs the operator"
summary: "Everything executable without the operator is done. The citation arc landed: skills #86 (handoff, retitled docs:->chore: before merging so no consumer-empty release), the three allowlist PRs (inquerito-casa #64, viabilidade #30, form-engine #29) and the sources page + index (skills #87/#88) - all citing vercel-labs/skills#2947, where the tar advisory was ALREADY open (since 2026-12-03) with the fix merged upstream in vercel-labs/skills#2965 and only a release pending (skills@1.10.1 still pins tar ^7.5.22, re-probed 2026-12-11): no new issue, no comment, no PR was filed anywhere external, per the operator's explicit constraint. form-engine released 0.4.0 (operator merged chore: release main #30 at 16:49Z; npm view verified all eight @earcanjos/form-* at 0.4.0; the release carries workspace dep bumps and release chores only, no API change), and inquerito-casa adopted it (#65, ee0bbac: seven ranges ^0.3.0->^0.4.0 - a 0.x caret can never see the new minor - with the full gate suite green against 0.4.0: 838/838 tests, typecheck, 4-brand build, fallow clean, audit 2 at or above high / 0 failing). viabilidade uses no @earcanjos/* packages (verified). All four repos: zero open PRs, clean checkouts on synced main; skills 0.15.1, inquerito-casa 1.1.2, viabilidade 1.1.1 current and live (deploys smoke-proven earlier today, runs 48796656127 / 48796542670). What remains is all operator-gated: D8 (SheetJS home), mnq January, substack-dumper on the word, the Security workflow tick, D5, and the 2027-03-10 expiry watch riding vercel-labs#2947 and the upstream release of #2965."
keywords: ["closeout", "form 0.4.0", "npm live", "inquerito-casa adoption", "vercel-labs#2947", "zero external footprint", "D8", "mnq January", "substack-dumper", "Security tick", "2027-03-10 expiry", "gh REST fallback", "search before filing"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Nothing is executable without the operator. Run the start block, confirm the state, then ask the operator which carry to open - D8 first (it unblocks the only implementation work left: @earcanjos/form-xlsx + a thin web-pwa skill, then the small viabilidade swap)."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "D8 taken as A and executed (form-engine #31 + the xlsx-export skill #93); the security self-host landed and the audit tick is proven; substack-dumper upgraded; all three consumer locks current; both release PRs and the viabilidade swap remain"
moved_to: "docs/handoffs/2026-12-11-d8-executed-handoff.md"
---

# Handoff: session close — everything doable without the operator is done (2026-12-11, evening)

Replaces `2026-12-11-tar-refile-and-remainder-handoff.md` (closed by the PR
that adds this file). Its must-first resolved better than planned: the tar
advisory was already tracked at vercel-labs/skills#2947 with the fix merged
upstream (#2965), so the re-file became a citation swap with zero external
footprint, exactly as the operator demanded.

## 0. Start here

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all
npm run gates
```

Everything executable without the operator is done. Section 3 is entirely
operator-gated: ask which carry to open; D8 first, because it unblocks the
only implementation work left.

## 1. Done (verified this session, on main)

| Item | Evidence |
|---|---|
| The citation arc, merged | inquerito-casa #64 (dc4b36a), viabilidade #30 (a54de47), form-engine #29 (ec9dab1): both D2 allowlist reasons now cite vercel-labs/skills#2947, reason + 2027-03-10 expiry unchanged, audit 2/0 before and after each |
| The advisory was already upstream | vercel-labs/skills#2947 open since 2026-12-03; fix merged there in #2965; release pending (skills@1.10.1 still declares tar ^7.5.22, probed 2026-12-11); npm's Repository field for `skills` points at vercel-labs/skills — no new issue, comment or PR filed anywhere external |
| skills housekeeping | #86 merged as `chore:` (title fixed from `docs:` before merging — a `docs:` handoff PR cuts a consumer-empty patch; #84 did exactly that and collected into 0.15.1); #87 sources/mattpocock.md states the CLI/repo distinction; #88 rebuilt the index |
| form-* 0.4.0 live | operator merged form-engine `chore: release main` (#30, 294d3b2, 16:49Z); npm view: all eight @earcanjos/form-* at 0.4.0 (checked ~17:00Z); 0.4.0 = workspace dep bumps + release chores, no API change (per-package changelogs) |
| inquerito-casa adopted 0.4.0 | #65 (ee0bbac): seven ranges ^0.3.0 → ^0.4.0 — a 0.x caret never resolves the new minor; full gate suite green against 0.4.0 twice (838/838, typecheck, 4-brand build, fallow clean, audit 2/0); viabilidade uses no @earcanjos/* packages (verified) |
| Releases current and live | inquerito-casa 1.1.2 / viabilidade 1.1.1 deployed + smoke-proven today (runs 48796656127 / 48796542670); their chore-only merges correctly offered no new release (Release Please runs on every main push, offers nothing for `chore:`) |
| Repos clean | zero open PRs everywhere; all checkouts on synced main; check-sources --all exactly the 2 deliberate problems (substack-dumper, mnq) + fallow 3.53.0 pinned vs 3.57.0 upstream (deliberate, fallow-baseline) |

## 2. Decisions for the operator

### D8. Where should the SheetJS export capability live? (carried, undecided)

The operator's position (2026-12-11): the capability should be a shared tool
("in our earcanjos/FORMs, an optional one"), not the viabilidade-local
vendored file D4 produced.

- **A. `@earcanjos/form-xlsx`** (new package in form-engine, the form-pdf
  pattern): vendored SheetJS in the package dist, a pure read/patch/write
  core plus a template-clone helper; DOM glue stays per app. Pros: one
  vendoring point, importable anywhere, audit-clean for consumers,
  symmetric with form-pdf (jsPDF) and form-zip (fflate). Cons: real package
  work; the naming call (`@earcanjos/sheet` if non-form apps dominate);
  viabilidade swaps its copy in a small follow-up.
- **B. Skill-only recipe.** No importable code; every consumer re-vendors
  1 MB. Does not meet the stated goal.
- **C. Leave it local.** Zero work; stays app-trapped.
- Recommended: **A + a thin web-pwa skill pointing at it**. viabilidade #27
  is merged and live, so D8 is a follow-up swap, not a redo. Its own
  session.

### Carried small calls (unchanged)

- **D5** (SAFEGUARD_API_KEY): un-taken; default skip stands.
- The tracked `.claude/skills/earcanjos-ci-on-demand` shim in viabilidade:
  retire or leave (cosmetic).
- **substack-dumper's skills:upgrade**: awaiting the word; half of
  check-sources' 2 problems.
- **The operator's own 0.4.0 validation**: was "in flight" at session
  close; the consumer-side validation (inquerito-casa's full suite against
  0.4.0) is green. If the operator's check covered anything more, record
  its result.

## 3. Tasks to execute (all operator-gated)

0. **Ask D8.** If A: its own session — new form-engine package
   `@earcanjos/form-xlsx` (vendored SheetJS, VENDOR.md sha256 discipline),
   then the thin web-pwa skill, then the small viabilidade swap PR.
1. **mnq OpenSpec 2.2.0 → 2.3.0**: January, or when the operator opens that
   repo (operator-set 2026-12-10). The other half of check-sources' 2
   problems.
2. **substack-dumper's upgrade** on the word (`npm run skills:upgrade`
   there).
3. Optional, per operator: one by-hand `audit` workflow tick (the only
   registered-but-unproven wiring left); the skills repo self-hosting its
   own Security workflow.
4. **The 2027-03-10 expiry watch** rides vercel-labs/skills#2947: at
   expiry, either upstream shipped a release carrying #2965 (then bump the
   skills pin, re-run audit, and the two allow entries retire) or the
   entries get a deliberate renewal.

## 4. Missing things we had forgotten

- **Search the tracker before filing upstream.** The must-first (re-file
  the tar advisory) would have duplicated vercel-labs/skills#2947, open
  since 2026-12-03 with the fix already merged (#2965). The gotcha
  upgrades to: verify the publishing repo (npm's Repository field) AND
  search open issues first.
- **gh's GraphQL projectCards path fails on these repos** (classic
  Projects deprecation): `gh pr edit` dies with "GraphQL: Projects
  (classic) is being deprecated...". REST works everywhere: PATCH
  repos/<r>/pulls/<n> (title), PUT repos/<r>/pulls/<n>/merge (squash),
  DELETE repos/<r>/git/refs/heads/<branch>, POST repos/<r>/pulls (create
  fallback, human-pr step 4).
- **The `docs:`/`chore:` handoff rule bit twice**: #84 merged as `docs:`
  and cut 0.15.1 with nothing for consumers; #86 was caught and retitled
  `chore:` pre-merge. The PR title workflow checks shape, not type choice.
- **Release Please in the app repos runs on every main push** (the 14:49Z
  and 15:47Z runs prove it) and correctly offers nothing for chore-only
  merges — do not expect a release PR after chore commits.
- **0.x carets pin the minor**: inquerito-casa's `^0.3.0` could never see
  0.4.0; consumer bumps need explicit range edits.
- **viabilidade's checkout is nested**: automation/moura-imobiliario/viabilidade.

## 5. Gotchas (durable)

- Before any upstream filing: verify the publishing repo (npm's Repository
  field) and search the tracker for an existing issue.
- Use REST for gh PR mutations on these repos (the GraphQL projectCards
  path fails); human-pr step 4 already names the REST fallback.
- Handoff PRs are `chore:` (AGENTS.md); the PR title check will not stop
  you from picking the wrong type.
- Never remove the `if: !cancelled() && needs.deploy.result == 'success'`
  guard on the smoke jobs — a skipped job anywhere upstream skips an
  unguarded dependent (why smoke never ran on 1.1.0/1.1.1).
- jsdom fires no image events (vitest 5): the images.test.ts stub records
  why; removing it re-creates hanging tests.
- Vendored SheetJS updates are manual by design (VENDOR.md: tarball,
  sha256, verification steps); never hand-edit.
- The D2 allowlist entries work only with the 0.15.0+ package-keyed
  audit.mjs matcher; do not copy them into a repo with an older vendored
  script.
- Handoff conventions: a closed handoff's body is never edited (state
  lives in frontmatter); `records collect --write` rebuilds the index in a
  PR of its own; a handoff PR never edits the index README.
- Budget discipline (operator-set): private repos skip checks by design
  (`private:minimal`); form-engine is the public repo where CI runs free;
  SCA never auto-triggers (metered).
