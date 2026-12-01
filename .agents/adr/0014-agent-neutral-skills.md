# Skills and their checks work for every agent, not only Claude

Date: 2026-12-01. Decided by: operator ("Fallow was failing in those repos.
We need some rules in this skills repo so we don't make the same mistake ...
or if these skills we are creating are only Claude compatible").

## Context

- Fallow's MCP server (pinned 3.51.0) exposes `symbol_impact` with a
  top-level `oneOf` in its input schema. Claude accepts it; OpenAI-style
  providers reject the whole request. In inquerito-casa and viabilidade every
  opencode turn failed, while Claude Code sessions saw nothing wrong. It was
  found by hand and documented in skills#35.
- Our repos are worked on by Claude Code, opencode, Codex and Cursor, and by
  people. `ci-on-demand` (ADR 0013) enforced the PR `CI:` line only through a
  Claude Code hook.

## Decision

1. **Agent-neutral first.** A rule we rely on is enforced where every agent
   and every person passes: git hooks and GitHub workflows, running a tested
   script. An agent hook (Claude Code, an opencode plugin) is an extra that
   gives earlier feedback, never the only layer.
2. **Skills are plain Agent Skills.** A `SKILL.md` works from its `name`,
   `description` and body alone. Agent-specific files (`.claude/`,
   `$CLAUDE_PROJECT_DIR`, opencode config) live in templates marked as
   extras for that agent, next to the neutral way to get the same result.
3. **MCP servers are checked for portability.** `scripts/check-mcp-schemas.mjs`
   starts a server over stdio, lists its tools and fails on schemas other
   providers reject. It runs whenever a pinned tool that ships an MCP server
   moves, and before a skill tells repos to install one.
4. `ci-on-demand`: the PR workflow warns when a PR body has no `CI:` line,
   whoever opened it; the Claude Code hook stays as an extra.

## Consequences

- A tool pin move (`sources/sources.json`) now includes the schema check;
  for fallow, its result decides whether `fallow-baseline` section 3b (turn
  off `symbol_impact` in opencode) still applies.
- New skills are reviewed against the checklist in `AGENTS.md`.
