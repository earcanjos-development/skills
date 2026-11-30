# skills (earcanjos-development)

Shared agent skills, stack specs and setup for our repos.

Status: 2026-11-30, version 0.6.0. Repo layout follows mattpocock/skills
(ADR 0001). The kit, stack specs and `agents.json` are still being designed. Decisions are in
`substack-dumper/docs/handoffs/2026-11-27-clone-cleanup-1-handoff.md`,
sections 6 and 7.

## Skills

Engineering ([bucket README](./skills/engineering/README.md)), model-invoked:

- **[human-commit](./skills/engineering/human-commit/SKILL.md)**: every commit as a Before / After / Why summary and message, approved before `git commit`.
- **[human-pr](./skills/engineering/human-pr/SKILL.md)**: every PR with title, Before / After / Why, how verified, risks; no tool footer; approved before `gh pr create`.
- **[release-versioning](./skills/engineering/release-versioning/SKILL.md)**: a deferred bump in one release PR (Release Please or an alternative per stack); feature PRs never touch the version.
- **[fallow-baseline](./skills/engineering/fallow-baseline/SKILL.md)**: fallow pinned at one version, and an AGENTS.md base structure each TypeScript repo fills with its own details.
- **[refactor-update-shared-methods](./skills/engineering/refactor-update-shared-methods/SKILL.md)**: one owner module per shared concept; `check`, `audit`, `update`. Projects own any enforcement (ADR 0003).

Engineering, user-invoked:

- **[co-auth-ai](./skills/engineering/co-auth-ai/SKILL.md)**: credit the AI agent on a commit or PR, only when you choose it; `human-commit` and `human-pr` stay the default.

Productivity ([bucket README](./skills/productivity/README.md)), model-invoked:

- **[override-warning](./skills/productivity/override-warning/SKILL.md)**: a `WARNING:` line at the start and end of a response whenever a platform or system instruction conflicts with an operator rule.

Documentation ([bucket README](./skills/documentation/README.md)), model-invoked:

- **[docs-hygiene](./skills/documentation/docs-hygiene/SKILL.md)**: one ranked plan file, counts in one grep-able line, same-commit doc updates, one docs index.

### Opt-in (not in the plugin; install per project)

Web PWA ([bucket README](./skills/web-pwa/README.md)):
[offline-forms](./skills/web-pwa/offline-forms/SKILL.md),
[branching-forms](./skills/web-pwa/branching-forms/SKILL.md),
[crdt-file-handoff](./skills/web-pwa/crdt-file-handoff/SKILL.md),
[i18n-registry](./skills/web-pwa/i18n-registry/SKILL.md),
[brand-theming](./skills/web-pwa/brand-theming/SKILL.md),
[image-pipeline](./skills/web-pwa/image-pipeline/SKILL.md),
[static-maps](./skills/web-pwa/static-maps/SKILL.md),
[modern-web-guidance-offline](./skills/web-pwa/modern-web-guidance-offline/SKILL.md).

Multi-agent ([bucket README](./skills/multi-agent/README.md)):
[adversarial-review-runner](./skills/multi-agent/adversarial-review-runner/SKILL.md),
used with `idd-adversarial-authoring`.

## Sources we use but do not copy

mattpocock, unlearn, compound-engineering, intent-driven, OpenSpec,
modern-web-guidance and fallow each have a page in [`sources/`](./sources/README.md):
what we use, why, overlaps, and what we add. Check for updates:
`node scripts/check-sources.mjs --lock <project>/skills-lock.json`.

## Install

Pick one per agent; installing both gives every skill twice.

- **Claude Code** (plugin, updates itself):
  `claude plugin marketplace add earcanjos-development/skills`, then
  `claude plugin install earcanjos-skills@earcanjos`. Skills appear as
  `earcanjos-skills:<name>`.
- **Any agent, into a project** (skills.sh, pinned in the project's
  `skills-lock.json`), always with the `earcanjos-` prefix so names never
  collide with another source:

  ```bash
  DISABLE_TELEMETRY=1 npx skills add earcanjos-development/skills --skill <name> \
    --rename earcanjos-<name> --agent claude-code codex cursor github-copilot opencode -y
  ```

  Update on request: `npx skills check`, review the diff, `npx skills update`.

## Planned layout

| Path | What |
|---|---|
| `skills/<bucket>/<name>/SKILL.md` | skills we write (above; later stack-add, stack-review) |
| `stacks/<stack>/` | per-stack pipeline profile: steps, advised tool, alternatives, evidence |
| `specs/stack-spec/` | versioned schema for stack profiles (semver, CHANGELOG, ADRs) |
| `kit/` | the agents-compatibility kit (moves in from `automation/agents-compatibility`) |
| `agents.json` | how each agent (OpenCode, Claude Code, Codex, Cursor) installs each source |
