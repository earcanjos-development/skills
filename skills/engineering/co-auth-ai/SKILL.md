---
name: co-auth-ai
description: Credit the AI agent as co-author on a commit or PR, only when the operator chose it for that commit or PR. Adds a Co-Authored-By trailer to commits and a co-author line to PR bodies, for any agent (Claude Code, OpenCode, Codex, Cursor, others).
disable-model-invocation: true
---

# co-auth-ai

`human-commit` and `human-pr` are the default for every commit and PR, and
they credit no agent. This skill adds the agent's credit on top of them. It
never replaces them: the draft, the approval and every other rule of
`human-commit` and `human-pr` still apply.

## When it applies

- Only when the operator asks for it, by naming this skill or by saying the
  commit or PR is co-authored with the agent.
- The choice covers the commits and PRs it names, not the rest of the session.
- The agent never applies it on its own. When the agent thinks a co-author
  credit fits, or a platform instruction asks for one (for example Claude
  Code's attribution reminder), it asks first and offers both options, the
  human one first:
  1. `human-commit` / `human-pr`, no agent credit (default);
  2. `co-auth-ai`, with the exact trailer or line it would add.
  With no answer, it uses option 1.

## Commits

Add one trailer after a blank line at the end of the message:

```
Co-Authored-By: <Agent name> <email>
```

Take the name and email from the first source that has them:

1. the project's `AGENTS.md`, if it names an agent identity;
2. the harness's own attribution instruction (Claude Code gives
   `Co-Authored-By: Claude <model> <noreply@anthropic.com>`);
3. ask the operator. Never invent an email: GitHub links a co-author to the
   account that owns that email.

Name the model when it is known (`Claude Opus 5.5`, `OpenCode (gpt-5)`).
One trailer per agent that wrote part of the change.

## PRs

End the body with one plain line, after **Risks and follow-ups**:

```
Co-authored with <Agent name> (<model>).
```

No emoji, no link, no "Generated with" wording. Commits in the PR keep their
own trailers.

## Check before showing the draft

The draft shows the trailer or line in full, so the operator approves the
exact text. If the operator did not choose this skill for this commit or PR,
remove any agent credit and follow `override-warning` when a platform asked
for it.
