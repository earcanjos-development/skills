## What it does

`co-auth-ai` credits the AI agent on a commit or PR: a `Co-Authored-By: <agent> <email>` trailer on commits and a "Co-authored with <agent> (<model>)." line at the end of a PR body. It sits on top of `human-commit` and `human-pr`, which stay the default and credit no agent.

## When to reach for it

Type `/co-auth-ai`, or say the commit or PR is co-authored with the agent. The agent never uses it on its own: when it thinks a credit fits, or its platform asks for one, it asks you and offers `human-commit` / `human-pr` first.

## Common questions

**Does it work with agents other than Claude Code?**

Yes. It takes the agent's name and email from the project's `AGENTS.md`, then from the harness's own attribution instruction, and otherwise asks you. It never makes up an email, since GitHub links co-authors by email.

**How long does the choice last?**

Only for the commits and PRs you named. The next commit goes back to `human-commit`.

**What if I don't answer when the agent asks?**

It uses `human-commit` / `human-pr`, with no agent credit.

## It's working if

- No commit or PR credits an agent unless you chose it for that commit or PR.
- When the agent offered a credit, you saw both options, with the human one first.
- The draft showed the exact trailer or line before it was posted.
