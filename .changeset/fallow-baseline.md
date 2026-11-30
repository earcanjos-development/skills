---
"earcanjos-skills": minor
---

New always-on skill `engineering/fallow-baseline`. For JS and TS repos, it pins fallow at the exact version pinned here (3.51.0) and gives an `AGENTS.md` base (`templates/AGENTS.md`) that each repo fills in. Write that file before `fallow agent install`, so fallow adds only its marked block. `check-sources.mjs --all` now checks every pinned tool per consumer (`fallow`, `openspec`) and reports `tool drift` or `tool missing` (ADR 0008). Repos to update: earcanjos-development/viabilidade (exact pin, AGENTS.md from the template). Next to adopt: inquerito-casa, mnq-lab/mnq, form-engine.
