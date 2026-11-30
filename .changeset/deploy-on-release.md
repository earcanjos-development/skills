---
"earcanjos-skills": minor
---

New always-on skill `engineering/deploy-on-release`: production deploys when the Release Please PR merges, not on every merge. For Cloudflare Workers it ships `deploy-workers.yml` and a stdlib `deploy-dashboard.mjs`: a Deploy dashboard issue with one tick box per `wrangler*.jsonc` target (plus Deploy all) and a status table, gated on write access (ADR 0011). Repos to update: earcanjos-development/inquerito-casa, earcanjos-development/viabilidade.
