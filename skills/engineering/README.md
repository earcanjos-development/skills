# Engineering

Skills for daily code work.

## Model-invoked

The agent reaches for these when a task fits; you can also type them.

- **[human-commit](./human-commit/SKILL.md)**: Draft every commit as a Before / After / Why summary and message, and wait for approval before `git commit`.
- **[human-pr](./human-pr/SKILL.md)**: Draft every PR (title, Before / After / Why, how verified, risks), no tool footer, and wait for approval before `gh pr create`.
- **[release-versioning](./release-versioning/SKILL.md)**: Bump the version once, in a release PR built from Conventional Commits, so parallel PRs never conflict. Covers Node, Python, Go, Rust, Java and plain files, on GitHub, GitLab and Bitbucket.
- **[ci-on-demand](./ci-on-demand/SKILL.md)**: Run CI only when a change needs it or someone asks: one tested script, shared by git hooks, Claude Code hooks and workflows, labels each PR by kind and reports one `ci-result` check; `ci-setup.mjs` sets a repo up for its budget (`public`, `private`, or `private:free`, `private:minimal`, `private:medium` for a private repo on GitHub Free).
- **[security-audit](./security-audit/SKILL.md)**: Optional security steps from one tested script set: npm audit as the cheap gate (severity threshold, an allowlist where every entry carries a reason and an expiry, a fix that never breaks semver) and Safeguard SCA as the metered deep scan; a standalone `security.yml` run by hand or called by a workflow, `audit-setup.mjs` to wire a repo.
- **[skills-upgrade](./skills-upgrade/SKILL.md)**: `npm run skills:upgrade [version|main]`: upgrade the earcanjos skills, stop at breaking changes until the target is named, run each skill's migrations once.
- **[deploy-on-release](./deploy-on-release/SKILL.md)**: Deploy production when a release is cut, not on every merge. Cloudflare Workers templates: a workflow Release Please calls, and a Deploy dashboard issue with one tick box per Worker.
- **[fallow-baseline](./fallow-baseline/SKILL.md)**: Our layer on upstream fallow-setup for JS and TS repos: exact fallow pin, AGENTS.md base from `templates/`, written before `fallow agent install` so its block stays apart.
- **[refactor-update-shared-methods](./refactor-update-shared-methods/SKILL.md)**: Keep each shared concept in the one module that owns it: `check` before writing code, `audit` for twins, `update` after a refactor.

## User-invoked

Only you can start these; the agent asks before suggesting one.

- **[co-auth-ai](./co-auth-ai/SKILL.md)**: Credit the AI agent on a commit (`Co-Authored-By` trailer) or PR (co-author line), on top of `human-commit` / `human-pr`. Works with any agent.
