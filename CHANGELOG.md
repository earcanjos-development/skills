# earcanjos-skills

## 0.7.0

### Minor Changes

- [#25](https://github.com/earcanjos-development/skills/pull/25) [`d6f1f27`](https://github.com/earcanjos-development/skills/commit/d6f1f27e0174096f30dfad1ad319ca0d14c99653) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - New always-on skill `engineering/deploy-on-release`: production deploys when the Release Please PR merges, not on every merge. For Cloudflare Workers it ships `deploy-workers.yml` and a stdlib `deploy-dashboard.mjs`: a Deploy dashboard issue with one tick box per `wrangler*.jsonc` target (plus Deploy all) and a status table, gated on write access (ADR 0011). Repos to update: earcanjos-development/inquerito-casa, earcanjos-development/viabilidade.

- [#26](https://github.com/earcanjos-development/skills/pull/26) [`615fb7b`](https://github.com/earcanjos-development/skills/commit/615fb7b9b9c3613bb25d978dbc2ce35e992196e1) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - New always-on skill `documentation/merge-safe-records`: changelog entries go in `changelog.d/<date>-<slug>.md` and handoff status in each handoff's frontmatter, and a single `collect` step builds `CHANGELOG.md` and the handoff index from them, so parallel PRs never conflict on those files. Ships `scripts/records.mjs` (Node 18+ built-ins, nothing to install; runs in JS, TS and Python repos alike: `new`, `handoffs`, `close`, `collect`, `check --base`, `migrate-handoffs`) with its tests (ADR 0012). Used by: earcanjos-development/substack-dumper.

### Patch Changes

- [#27](https://github.com/earcanjos-development/skills/pull/27) [`0e23657`](https://github.com/earcanjos-development/skills/commit/0e236579efe268b2b148743f1320e8a4cb653be8) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - `human-pr`: step 8, check a PR is still open before pushing a follow-up commit, and check the commit reached the branch after pushing (from skills#19, merged before its rework was pushed). `deploy-on-release`: a Cloudflare gotchas section (the first deploy creates the Worker, custom domains in config and the token permission they need, a `routes` list replaces hand-added routes, guard the zone's other domains with a test, one brand list). Used by: earcanjos-development/substack-dumper (human-pr); earcanjos-development/inquerito-casa, earcanjos-development/viabilidade (deploy-on-release).

## 0.6.0

### Minor Changes

- [#19](https://github.com/earcanjos-development/skills/pull/19) [`1b0af8d`](https://github.com/earcanjos-development/skills/commit/1b0af8d703cb13a653f0f76e548755b7a3d555d1) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - web-pwa skills now reference, never copy: an **In code** section names the `@earcanjos/form-*` package and subpath that implements each pattern and points at form-engine's `llms.txt` and package READMEs for the functions, and a **Web platform guidance** section points at GoogleChrome's `modern-web-guidance` (installed unedited as `mwg-modern-web-guidance`) with the commands to install it and `modern-web-guidance-offline`. `crdt-file-handoff` says no package implements it yet (ADR 0010). Used by: earcanjos-development/inquerito-casa, earcanjos-development/viabilidade (modern-web-guidance-offline); next: earcanjos-development/form-engine.

## 0.5.0

### Minor Changes

- [#16](https://github.com/earcanjos-development/skills/pull/16) [`6e4e7f8`](https://github.com/earcanjos-development/skills/commit/6e4e7f8ddcfadc161e1100eab4b36c402bfc5bdf) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - New user-invoked skill `engineering/co-auth-ai`: credits the AI agent (any harness: Claude Code, OpenCode, Codex, Cursor) with a `Co-Authored-By` trailer on commits and a co-author line in PR bodies, only when the operator chooses it for that commit or PR. `human-commit` and `human-pr` are now the default and credit no agent; when a credit seems to fit, the agent asks and offers the human option first. `override-warning` treats Claude Code's trailer reminder as a conflict (ADR 0009). Used by: earcanjos-development/substack-dumper (human-commit, human-pr).

- [#13](https://github.com/earcanjos-development/skills/pull/13) [`0103b10`](https://github.com/earcanjos-development/skills/commit/0103b10965cd5321c9de8e99bc534129b3e5eefa) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - New always-on skill `engineering/fallow-baseline`. For JS and TS repos, it pins fallow at the exact version pinned here (3.51.0) and gives an `AGENTS.md` base (`templates/AGENTS.md`) that each repo fills in. Write that file before `fallow agent install`, so fallow adds only its marked block. `check-sources.mjs --all` now checks every pinned tool per consumer (`fallow`, `openspec`) and reports `tool drift` or `tool missing` (ADR 0008). Repos to update: earcanjos-development/viabilidade (exact pin, AGENTS.md from the template). Next to adopt: inquerito-casa, mnq-lab/mnq, form-engine.

### Patch Changes

- [#15](https://github.com/earcanjos-development/skills/pull/15) [`0dbedf7`](https://github.com/earcanjos-development/skills/commit/0dbedf74d58a64693d0b5427ff5f2b0bfaddd787) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - `human-pr`: show the body itself in the draft, push only after approval, a "submit without me" waiver covers only the work it names, open over REST when `gh pr create` fails, and build work that needs an unmerged PR locally until that PR merges. `human-commit`: pushing belongs to the PR step. From substack-dumper, 2026-11-29/30. Used by: earcanjos-development/substack-dumper.

## 0.4.0

### Minor Changes

- [#7](https://github.com/earcanjos-development/skills/pull/7) [`6fb2e99`](https://github.com/earcanjos-development/skills/commit/6fb2e99043fccdefe6c9e45946bf9d2351806807) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - New opt-in skill `web-pwa/modern-web-guidance-offline`: reads the guides of `mwg-modern-web-guidance` from its own `guides/` folder when the upstream `npx` commands cannot run. It replaces viabilidade's local edits to its upstream copy (ADR 0005). Install it next to `mwg-modern-web-guidance`. Used by: earcanjos-development/viabilidade. ADR 0006 keeps the agents-compatibility kit as a separate repo.

- [#8](https://github.com/earcanjos-development/skills/pull/8) [`3270d35`](https://github.com/earcanjos-development/skills/commit/3270d358a1daa07db77439026d33582e7f600ab6) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - The OpenSpec version (2.2.0) and the intent-driven schema (intent-driven-template v2.0.0) are now pinned in `sources/sources.json`, and `check-sources.mjs --all` reports `tool drift` and `schema drift` per consumer (ADR 0007). Consumers to update: [mnq-lab/mnq#20](https://github.com/mnq-lab/mnq/pull/20), [mnq-lab/agents-compatibility#3](https://github.com/mnq-lab/agents-compatibility/pull/3).

- [#9](https://github.com/earcanjos-development/skills/pull/9) [`7502e30`](https://github.com/earcanjos-development/skills/commit/7502e301e3af2468112c4ae2ff253f1cd75e2c4b) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - New always-on skill `engineering/release-versioning`: bump the version once, in a release PR built from Conventional Commits, so parallel PRs never conflict. It covers Node, Python (static, dynamic and app versions), Go, Rust, Java, PHP, Ruby and plain files, with GitHub workflows (release-please-action v5, action-semantic-pull-request v6) and GitLab and Bitbucket alternatives. `human-pr` and `human-commit` now add the conventional type in repos that use it. It replaces the hand-made copy in inquerito-casa. Used by: earcanjos-development/inquerito-casa.

### Patch Changes

- [#10](https://github.com/earcanjos-development/skills/pull/10) [`1d97870`](https://github.com/earcanjos-development/skills/commit/1d97870eb878af1a7ff4db396fc74c10a2d1b5a4) Thanks [@earcanjos-development](https://github.com/earcanjos-development)! - `release-versioning`: new "Rolling it out" and "Reading a run" sections, from the first rollouts (stale manifest after an early release PR, Actions permission checked up front, release PRs that run no CI under `GITHUB_TOKEN`). Used by: earcanjos-development/inquerito-casa, earcanjos-development/viabilidade.

## 0.3.0

### Minor Changes

- New buckets and a home for upstream sources (ADR 0004).

  - `documentation/docs-hygiene` (always-on, in the plugin): keep hand-written docs from drifting.
  - Opt-in buckets, never in the plugin; install per project with `--skill <name> --rename earcanjos-<name>`:
    - `web-pwa/`: `offline-forms`, `branching-forms`, `crdt-file-handoff`, `i18n-registry`, `brand-theming`, `image-pipeline`, `static-maps` (from inquerito-casa, with the `survey-` prefix dropped).
    - `multi-agent/`: `adversarial-review-runner`, our protected cross-family review on top of `idd-adversarial-authoring`.
  - `sources/`: one page per upstream (mattpocock, unlearn, compound-engineering, intent-driven, OpenSpec, modern-web-guidance, fallow) plus `sources.json`. `scripts/check-sources.mjs --lock <skills-lock.json>` reports the latest upstream and stale pins.
  - `scripts/link-skills.sh` now links only the skills listed in `plugin.json`.

## 0.2.0

### Minor Changes

- refactor-update-shared-methods keeps only the rule: find the owner module before writing, call its method, write no twins, move twins into the owner. The `scripts/shared_methods.py` script and the `templates/` (registry schema, pack README, Python test) are removed, and the `install` mode with them (ADR 0003). Only substack-dumper used that machinery, and it now owns its copy. A project that vendored the script keeps working, but the skill no longer updates it. The skill runs whatever check a project names in its `AGENTS.md`, and works the same in any stack.

## 0.1.0

- First release: `human-commit`, `human-pr`, `refactor-update-shared-methods` (engineering) and `override-warning` (productivity), shipped as a Claude Code plugin and through skills.sh.
