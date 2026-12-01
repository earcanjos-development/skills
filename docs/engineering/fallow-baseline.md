## What it does

`fallow-baseline` is our base for a JavaScript or TypeScript repo that uses fallow. Upstream `fallow-setup`, which `fallow agent install` writes, says how to set up the tool. This skill adds our part on top: fallow pinned at the exact version the skills repo pins, an `AGENTS.md` base structure (`templates/AGENTS.md`) that each repo fills with its own details, and the order that keeps fallow's generated block apart from our text.

## When to reach for it

When adding fallow to one of our TS repos, when a repo's `AGENTS.md` is still fallow's empty scaffold, or when `check-sources --all` reports `tool drift` for fallow.

## Common questions

**Why write AGENTS.md before running fallow?**

`fallow agent install` writes its full scaffold only when there is no `AGENTS.md`. When the file exists, it appends just its marked block and leaves the rest alone. viabilidade got the scaffold, with empty sections and the task map twice.

**Can a repo change the template's sections?**

It fills them and can add sections of its own. Keep the headings, so every repo reads the same way. A repo's details never go inside a fallow marker, because a rerun overwrites those.

**Do old findings have to be fixed first?**

No. The audit gate blocks only findings a change introduces. The setup PR lists the existing counts, and cleanup comes in later PRs.

**Why does opencode fail with "Invalid schema for function 'fallow_symbol_impact'"?**

Fallow's MCP server (3.51.0 and 3.52.0) has a `symbol_impact` tool with a top-level `oneOf` in its schema, and OpenAI-style providers reject it. opencode loads `.mcp.json` through oh-my-openagent, so the tool reaches those providers. It showed up when `fallow agent install` moved the MCP entry to `npx --no fallow-mcp`: before that, `fallow-mcp` was not on the PATH and the server never started. Add `"tools": { "fallow_symbol_impact": false }` to `~/.config/opencode/opencode.json`. The skill's section 3b has the details.

## It's working if

- `AGENTS.md` starts with our sections and has one fallow task map, inside fallow's marked block.
- Rerunning `fallow agent install` leaves `git status` clean.
- `check-sources --all` shows no `tool drift` for the repo.
