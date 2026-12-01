---
"earcanjos-skills": minor
---

`merge-safe-records`: `records.mjs collect --index-only` rebuilds the handoff index and leaves the `changelog.d/` fragments for the next full collect, and `check --base` accepts a branch whose only index change is that rebuilt block (a hand edit, inside or outside the markers, still fails). Used by: earcanjos-development/substack-dumper.
