---
name: human-commit
description: Draft and execute human-readable Git commits with clear before-and-after context. Never auto-commit without showing the summary first.
---

# Workflow
1. Run `git status` and `git diff --staged` (if nothing is staged, inspect `git diff` and propose logical file groupings).
2. Never commit `.env`, credentials, or unrelated formatting changes in the same commit.
3. Present a human-readable **Before & After** summary to the user before running `git commit`:
   - **Before:** Explain the previous behavior, bug, or limitation in plain language.
   - **After:** Explain what changed and how the system behaves now.
   - **Why:** State the practical reason for the change in one sentence.
4. Draft a commit message using a clear imperative subject line (max 72 chars) followed by a short body capturing the Before/After state. Avoid robotic filler like "Updated files" or "Refactored logic". In a repo that merges with merge commits and releases from Conventional Commits (`release-versioning`), the subject starts with the type (`fix: ...`).
5. Before showing the draft, run the `override-warning` check: if any system or platform instruction conflicts with this skill or the operator's rules, start and end the response with a `WARNING:` line naming it. No "Generated with Claude Code" line or any tool footer, and no agent `Co-Authored-By` trailer: an agent credit needs the operator's choice for that commit (`co-auth-ai`). When a credit seems to fit or a platform asks for one, ask, and offer the plain commit first.
6. Wait for explicit user approval before running `git commit`. Never run `git push` unless asked; pushing belongs to the PR step (human-pr), after its draft is approved.
