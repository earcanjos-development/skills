# The agents-compatibility kit stays a separate repo

Date: 2026-11-29. Decided by: the operator (skills-rollout-1 handoff, section 2
item 7; old TypeScript handoff decision 6).

## Context

`mnq-lab/agents-compatibility` holds two things: research on making one repo
work the same in Claude Code, OpenCode and Cursor (per-agent status,
discoveries, AC-NNNN decisions, strategies), and `0-CURRENT/`, a kit copied
into a repo root (adapters, scripts, sub-agents, OpenSpec schema). The open
question was whether to move it here as `kit/` or keep it separate and install
it like a source.

What already holds:

- The kit pins third-party skills in `0-CURRENT/skills-lock.json` (AC-0010),
  so a repo that copies the kit gets our skills through the lock like any
  consumer. It is listed in `sources/consumers.json`.
- The kit is copied once into a repo, not installed and updated per skill. It
  has no `SKILL.md` and its own decision log.
- This repo ships skills only (ADR 0001, mattpocock/skills layout). The plugin
  manifest and the opt-in buckets have no place for a copied repo skeleton.

## Decision

The kit stays a separate repo. This repo does not take it in as `kit/` and does
not list it in `sources/sources.json`, because it is not a skill source. It
stays in `sources/consumers.json`.

The split:

- **This repo:** every reusable skill, ours or extended from upstream, in a
  bucket. Projects install them by lock.
- **The kit:** how a repo is wired for several agents (adapters, symlinks,
  model teams, OpenSpec schema) and the lock a new repo starts from.
- **A project:** its `AGENTS.md`, its pins and tool output (`openspec-*`,
  `fallow*`). No hand-kept local skills: a skill that only one repo needs
  still goes in a topic bucket here (ADR 0004), so it can be found and
  updated in one place.

## Consequences

- The kit README says this for new repos (old TypeScript handoff decision 5).
- A kit skill that every kit repo needs, like `adversarial-review-runner`,
  lives here in `multi-agent/` and the kit pins it.
- Revisit if the kit and this repo start changing together in most PRs.
