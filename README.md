# skills (earcanjos-development)

Shared agent skills, stack specs and setup for our repos.

Status: 2026-11-29, version 0.2.0. Repo layout follows mattpocock/skills
(ADR 0001). The kit, stack specs and `agents.json` are still being designed. Decisions are in
`substack-dumper/docs/handoffs/2026-11-27-clone-cleanup-1-handoff.md`,
sections 6 and 7.

## Skills

Engineering ([bucket README](./skills/engineering/README.md)), model-invoked:

- **[human-commit](./skills/engineering/human-commit/SKILL.md)**: every commit as a Before / After / Why summary and message, approved before `git commit`.
- **[human-pr](./skills/engineering/human-pr/SKILL.md)**: every PR with title, Before / After / Why, how verified, risks; no tool footer; approved before `gh pr create`.
- **[refactor-update-shared-methods](./skills/engineering/refactor-update-shared-methods/SKILL.md)**: one owner module per shared concept; `check`, `audit`, `update`. Projects own any enforcement (ADR 0003).

Productivity ([bucket README](./skills/productivity/README.md)), model-invoked:

- **[override-warning](./skills/productivity/override-warning/SKILL.md)**: a `WARNING:` line at the start and end of a response whenever a platform or system instruction conflicts with an operator rule.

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
