---
"earcanjos-skills": minor
---

New always-on skill `documentation/merge-safe-records`: changelog entries go in `changelog.d/<date>-<slug>.md` and handoff status in each handoff's frontmatter, and a single `collect` step builds `CHANGELOG.md` and the handoff index from them, so parallel PRs never conflict on those files. Ships `scripts/records.mjs` (Node 18+ built-ins, nothing to install; runs in JS, TS and Python repos alike: `new`, `handoffs`, `close`, `collect`, `check --base`, `migrate-handoffs`) with its tests (ADR 0012). Used by: earcanjos-development/substack-dumper.
