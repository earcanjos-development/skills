---
name: docs-hygiene
description: Use when documentation drifts from the code it describes - when hand-written docs quote counts, dates or file lists that rot, or when planning documents multiply. Encodes the docs-honesty discipline proven in a 21k-line offline PWA.
---

# Documentation hygiene: docs that cannot lie

Every hand-written number, path and "done" claim in a doc is a future lie. The discipline below
keeps hand-written docs honest without generating everything.

## The rules

1. **One ranked work file.** All open work lives in a single `PLAN.md` in the docs folder (Now <=10 / Next /
   Later). Two task files describing the same work WILL drift - the largest doc-vs-doc
   duplication found in a real audit was a task table restating the backlog item-for-item.
2. **A count lives in exactly one grep-able state line per file.** Prose says "run `npm test`",
   never a number. Counts rot the moment a test is added; commit bodies proved it (a commit
   claimed "633 -> 572" for a file the tree measured at 579).
3. **Volatile numbers are exempt from verbatim preservation.** If a preserved text embeds a count
   ("431 passing" inside a "preserve verbatim" rule), the two mandates fight forever. Exempt
   counts; update them via the same-commit rule.
4. **Same-commit updates (D1).** A commit that changes facts updates every doc that quotes them,
   in the same commit. Delivered work items are deleted, never struck through.
5. **One canonical index.** Every file in the docs folder has a verdict (keep/merge/archive/
   delete/new) in a single INDEX. Unindexed files accumulate silently (two 300+ line docs were
   found unindexed in a real repo).

## Where this came from

A 5-analyst adversarial audit of one repo found 18 distinct doc-drift classes; all were doc-internal
(no code had changed).
