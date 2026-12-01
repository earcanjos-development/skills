---
"earcanjos-skills": minor
---

New always-on skill `ci-on-demand` (ADR 0013): one tested script (`ci-kind.mjs`) classifies a change as docs, code, infra or release and decides whether CI runs, for the git pre-push hook, a Claude Code hook that blocks a PR without a `CI:` line, and the GitHub workflows (`ci.yml` labels each PR and reports one `ci-result` check ready for branch protection; `checks.yml` holds optional parallel checks, including a smoke check of production URLs). `human-pr` now asks for a `CI:` line, and `deploy-on-release` rule 5 checks PRs on demand. Used by: `human-pr` in earcanjos-development/substack-dumper (update its lock). `ci-on-demand` is new: inquerito-casa, viabilidade and substack-dumper adopt it in their own PRs.
