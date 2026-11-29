---
"earcanjos-skills": minor
---

New always-on skill `engineering/release-versioning`: bump the version once, in a release PR built from Conventional Commits, so parallel PRs never conflict. It covers Node, Python (static, dynamic and app versions), Go, Rust, Java, PHP, Ruby and plain files, with GitHub workflows (release-please-action v5, action-semantic-pull-request v6) and GitLab and Bitbucket alternatives. `human-pr` and `human-commit` now add the conventional type in repos that use it. It replaces the hand-made copy in inquerito-casa. Used by: earcanjos-development/inquerito-casa.
