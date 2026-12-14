# One record format: handoffs in docs/handoffs

Date: 2026-12-14. Decided by: the operator's Wave 2 directive ("continue
Wave 2, do the most work you can without me"), applying XR-008
recommendation A (one record format: handout to handoff; teach resume).

## Context

Two record formats coexisted:

- `docs/handoffs/*.md` - dated, `ce-handoff/v1` frontmatter with `status:`,
  `status_note:` and `moved_to:`, indexed by `records.mjs`, listed by
  `scripts/resume.mjs` and checked by `records -- check`.
- `docs/HANDOUT-*.md` - free-form briefings outside the index and invisible
  to every tool.

The newest and best-written record was a handout,
`docs/HANDOUT-2026-12-12-hucre-release-session.md`, which called itself the
current entry point while `resume.mjs` reported no open handoff. `CONCEPTS.md`
said to avoid the word "handout" and then flagged the ambiguity; `llms.txt`
never mentioned the handouts.

## Decision

One record format: the handoff in `docs/handoffs/`, dated, with the
`ce-handoff/v1` frontmatter. `resume.mjs`, the handoff index and
`records.mjs check` are its only readers, and a session's new record is a
handoff. A person-facing summary (the old handout's role) is a
`## For the operator` section at the top of the handoff, not a second file.

The two existing `docs/HANDOUT-*.md` files are historical documents. Their
bodies stay as written; each carries a short provenance note pointing at this
decision and the handoff index. Open items they name are carried forward in
the successor handoff by copying them forward, never by editing the
historical file.

## Consequences

- `node scripts/resume.mjs` lists the newest record without learning a second
  directory.
- `CONCEPTS.md` has one glossary entry for the record (Handoff) and no
  flagged ambiguity.
- `npm run records -- check` validates the same schema everywhere.
- The two handouts remain readable as evidence but are no longer state.
