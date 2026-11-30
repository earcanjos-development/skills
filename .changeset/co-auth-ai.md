---
"earcanjos-skills": minor
---

New user-invoked skill `engineering/co-auth-ai`: credits the AI agent (any harness: Claude Code, OpenCode, Codex, Cursor) with a `Co-Authored-By` trailer on commits and a co-author line in PR bodies, only when the operator chooses it for that commit or PR. `human-commit` and `human-pr` are now the default and credit no agent; when a credit seems to fit, the agent asks and offers the human option first. `override-warning` treats Claude Code's trailer reminder as a conflict (ADR 0009). Used by: earcanjos-development/substack-dumper (human-commit, human-pr).
