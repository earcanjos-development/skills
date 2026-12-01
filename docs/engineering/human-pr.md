## What it does

`human-pr` drafts every pull request: a title, **Before / After / Why**, how it was verified (the exact commands and results), and risks and follow-ups. It shows the draft and waits for approval before `gh pr create`, and again before editing an open PR. The body never carries a tool footer.

## When to reach for it

Type `/human-pr`, or the agent reaches for it automatically whenever it opens or edits a PR. Finish the commits first with `human-commit`.

## Common questions

**Which branch does it target?**

The repo's default branch, never another feature branch, so no PR lands in a dead branch.

**What if a PR already exists for the branch?**

It updates that PR instead of opening a second one.

**What if the change needs a PR that is not merged yet?**

It builds the change on a local branch from that PR and waits. After the first PR merges, it merges the default branch in and opens the new PR against the default branch, so no PR is ever stacked.

**What if `gh pr create` fails?**

It checks that no PR was opened anyway, then opens it through GitHub's REST API with the same approved title and body.

**What if the PR was merged while I was still adding to it?**

It checks the PR is open before every follow-up push. If it was merged, it opens a new PR with that commit instead of pushing to the dead branch.

## It's working if

- Each PR body says what was run to verify it, and what was not.
- You saw the full title and body before the PR existed, and the branch was not pushed before then.
- No PR body ends with "Generated with Claude Code", and none credits an agent unless you chose `co-auth-ai` for it.
