---
"earcanjos-skills": minor
---

`merge-safe-records`: `"changelog": null` in the `--config` JSON turns the changelog half off for repos whose release tool writes `CHANGELOG.md` (Release Please, Changesets): no fragments, `new` refuses, `collect` leaves the changelog alone, and `check --base` accepts a release PR's changelog edit. Handoffs work as before. This repo uses it (`records.json`). Used by: earcanjos-development/substack-dumper (update the lock; set it once Release Please lands there).
