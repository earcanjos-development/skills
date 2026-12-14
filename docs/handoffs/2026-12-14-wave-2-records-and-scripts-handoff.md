---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-14T18:45:00Z"
title: "Wave 2: the record format is unified as handoffs, the state lines corrected, the scripts tested"
summary: "The record format is unified (XR-008, SK-016): docs/handoffs with frontmatter is the one record, resume lists the newest one, and the two docs/HANDOUT files are historical documents with provenance notes. SK-020's correction: the closed 2026-12-11 handoff's 'nothing is executable' premise was false; the v2 catalogue (adversarial-review-v2-2026-12-14/skills/10-tasks.md) enumerates agent-executable work. SK-116 reconciles the 20 tags, 19 releases and 26 changelog sections in the release-versioning docs page; SK-044 corrects llms.txt to 0.16.1. The companion scripts/tests PR tests ci-setup, the records frontmatter parser, sync-plugin-version and the shell helpers, and makes check-sources print the commit lag and changed-skill count. Consumer pins stay bump-on-touch; measured 2026-12-14 on main 267cae3: the three consumers pinned at d3a8006 are 11 commits behind and 4 files under skills/ changed, none a skill they pin (content-zero for them); substack-dumper at 253eec4 is 12 commits behind and its pinned merge-safe-records script changed in the Wave 1 records PR."
keywords: ["Wave 2", "XR-008", "SK-016", "SK-020", "SK-116", "SK-044", "record format", "handoff", "handout", "consumer pins", "bump-on-touch", "scripts tested"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Two Wave 2 PRs are open for the operator to merge: this records PR and the scripts/tests PR. After they merge, close this handoff. The remaining operator decisions from the v2 catalogue are SK-005..SK-008 (CI budget, required check, machine-read config paths, rule-file location); the rest of the catalogue stays open for the next session."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "PRs #103 and #104 merged 2026-12-14 (20:06Z/20:11Z); releases followed through 0.16.3 (#107) and the Wave 3 docs sweep #108 merged; the skills sweep continues from the cross-repo store."
moved_to: "sentinel-engineering/handoffs/2026-12-14T2140Z-wave-3-ic-crdt-splits-handoff.md"
---

# Handoff: Wave 2 — records unified, state lines corrected, scripts tested (2026-12-14)

## For the operator

- Merge the two Wave 2 PRs: this records PR and the scripts/tests PR.
- Nothing else is gated on a decision. SK-005..SK-008 are the remaining
  operator decisions listed below; everything else in the v2 catalogue is
  agent-executable.

## Done (this session, verified on main)

| Item | What |
|---|---|
| XR-008 / SK-016 — one record format | `docs/handoffs/` with `ce-handoff/v1` frontmatter is the one record. `CONCEPTS.md` carries one glossary entry (Handoff). The two `docs/HANDOUT-*.md` files carry a provenance note and are historical documents; ADR 0018 records the decision. `node scripts/resume.mjs` lists this handoff as the newest record. |
| SK-020 — premise corrected | The closed `2026-12-11-d8-executed-handoff.md` said "Nothing is executable without the operator." That premise was false. The v2 catalogue (`automation/adversarial-reviews/adversarial-review-v2-2026-12-14/skills/10-tasks.md`, plus `cross-repo/tasks-index.json`) enumerates agent-executable work; Wave 2 executed a broad slice without operator input. The closed handoff's body stays frozen; the correction is here. |
| SK-116 — three histories reconciled | `docs/engineering/release-versioning.md` now names the three counts as of v0.16.1: 20 git tags (`v0.7.0`–`v0.16.1`), 19 GitHub releases (`v0.8.0`–`v0.16.1`; `v0.7.0` is tagged but never released), and 26 `CHANGELOG.md` version sections (`0.1.0`–`0.16.1`; the first eight predate tagging). |
| SK-044 — `llms.txt` version | `Version 0.14.1` corrected to `0.16.1`, matching `package.json`. |
| Consumer pin lag (SK-067) | Measured on `main` `267cae3`: the three consumers (`inquerito-casa`, `viabilidade`, `form-engine`) pin `d3a8006`, 11 commits behind, with 4 files under `skills/` changed since (`merge-safe-records` script and test, web-pwa README, `xlsx-export/SKILL.md`), none of them a skill those three pin — content-zero for them. `substack-dumper` pins `253eec4`, 12 commits behind, and its pinned `merge-safe-records` script changed in the Wave 1 records PR, so its pin is not content-zero. The companion PR makes `check-sources --all` print the commit lag and changed-file count per lock. The README records the bump-on-touch convention (XR-002, Wave 1). |

The companion scripts/tests PR (kind:code) covers SK-004/SK-098
(`ci-setup check --source`), SK-026/SK-096 (frontmatter parser edges and a
no-frontmatter handoff), SK-097 (`sync-plugin-version --check` tests;
SK-053's header landed in Wave 1), SK-070 (`check-sources` lag line), SK-067
and SK-068 (the measured lag and the bump-on-touch convention), and SK-094
(shell-script smoke tests).

## Open items carried forward

Copied from the historical hucre briefing and the estate review:

- The import-compare follow-up (stamp per-cell mapping formulas on export, or
  wait for hucre's shared-formula expansion upstream).
- The journal-repo decision (the operator's open design question).
- `mnq`'s OpenSpec 2.3.0 when January opens that repo.
- The 2027-03-10 audit allowlist expiry watch (rides vercel-labs/skills#2947).
- After 2027-01-07: the external skills batch, fallow 3.57, the hucre upstream
  note.
- Operator decisions out of Wave 2 scope: SK-005..SK-008 (CI budget for code
  PRs, required check on `main`, machine-read config classification, rule-file
  location in CI paths).
- Consumer pins: bump-on-touch. `substack-dumper` is out of date for
  `merge-safe-records`; the next consumer dependency change takes current
  `main`.

## Historical briefings

- [`docs/HANDOUT-2026-12-11-d8-session.md`](../HANDOUT-2026-12-11-d8-session.md)
- [`docs/HANDOUT-2026-12-12-hucre-release-session.md`](../HANDOUT-2026-12-12-hucre-release-session.md)

Both are historical documents (ADR 0018); their bodies are kept as written
and are not state.
