---
name: adversarial-review-runner
description: Run the reviewer of an adversarial-authoring round in a different model family through the agents-compatibility kit's protected runner, and treat any failed, stale or invalid run as no review. Use together with idd-adversarial-authoring whenever a project with the kit asks for adversarial authoring, a model council or a cross-model review.
---

# adversarial-review-runner

Extends the upstream `adversarial-authoring` skill from
intent-driven-dev/intent-driven-template (installed as
`idd-adversarial-authoring`). Follow that skill for the workflow, its
completion gates, council notes and guardrails. This skill adds only what
the kit provides on top: models per team, and a reviewer from a different
model family that cannot change the repo. Do not copy the upstream text here.

Needs the agents-compatibility kit in the project (`.agents/scripts/models.ts`,
`.agents/models/teams.json`). Without it, use the upstream skill alone.

## Calling the sub-agents

`adversarial-author` and `adversarial-reviewer` are defined once in
`.agents/agents/`:

- Claude Code: the Agent tool with `subagent_type: adversarial-author` /
  `adversarial-reviewer`.
- Cursor: its subagent tool (reads `.cursor/agents`, then `.claude/agents`).
- OpenCode: `@adversarial-author`, `@adversarial-reviewer`.
- Any other agent with sub-agents: a fresh sub-agent whose prompt is the
  matching file in `.agents/agents/` plus the task context.

## Models

Two different model families (for example Claude writes, GPT reviews). Models
come from the active team in `.agents/models/teams.json`; never put a model in
the shared agent files.

- `node .agents/scripts/models.ts list` | `use <team>` | `ping`.
- OpenCode's `.opencode/opencode.json` and Cursor's `.cursor/agents/<role>.md`
  wrappers are generated from the active team.

## The protected review (Claude Code, or any agent with a shell)

The author is the current agent; the reviewer runs in OpenCode:

1. Write the author draft to its target path first. The review is bound to
   that exact content by sha256.
2. `echo "<goal + extra context>" | node .agents/scripts/models.ts review <draft> <context files...>`
   - `preflight` exits 2 when any OpenCode session works in this repo, so a
     review never runs next to another agent's work.
   - It writes a self-contained job `review/<name>.JOB.md` beside the draft
     and runs the read-only `review-runner` agent (no shell, web or
     sub-agents; it can write only `review/*.REVIEW.md`).
   - It fails if any other file changed during the run, and validates
     `review/<name>.REVIEW.md`.
3. Exit 0 is a valid review. Any other exit is **no review**: stop, report the
   exit code and message, and offer (a) wait and retry, (b) run the job by hand
   in OpenCode (steps are in the JOB file, then `models.ts check <draft>`),
   (c) switch team. Never continue as if reviewed. A same-family reviewer only
   with the user's explicit OK, and the council notes then say
   "single-family review (user-approved)".
4. If the draft changes after the review (`check` exit 6, STALE), review again,
   or record in the council notes exactly what changed after the review.

## Council notes

On top of the upstream structure, record the tool, team and models used for
author and reviewer, and the job id. Keep the `review/` folder (JOB and REVIEW
files) beside the artifact; `*.RUN.log` files are git-ignored.
