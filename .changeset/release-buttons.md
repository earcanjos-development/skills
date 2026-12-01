---
"earcanjos-skills": minor
---

`release-versioning`: Release Please in every repo (ADR 0013). New `templates/release-please.yml` with a manual run whose `bump` choice (patch, minor, major) sets the next release PR's version through a `Release-As` commit, computed by the new `scripts/next-version.mjs` (stdlib, tested); after a release it runs the `ci-on-demand` checks only when the repo's release mode is `always`, then the deploy. Notes on batching releases and protected branches (`RELEASE_TOKEN`). Used by: earcanjos-development/inquerito-casa, earcanjos-development/viabilidade (update the lock, then adopt the template in their own PR).
