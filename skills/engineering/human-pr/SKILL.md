---
name: human-pr
description: Draft and open human-readable pull requests with clear before-and-after context. Never open or edit a PR without showing the draft first.
---

# Workflow
1. Run `git status`, `git log --oneline <default>..HEAD` and `git diff --stat <default>...HEAD` (`<default>` is the repo's default branch, usually `main`) to see every commit and file the PR carries. If the tree is dirty, finish the commits first (human-commit skill).
2. Check that the branch is not the default branch and that no PR already exists for it (`gh api 'repos/<owner>/<repo>/pulls?head=<owner>:<branch>&state=all'`). If one exists, update it instead of opening a second one.
3. Never include `.env`, credentials, or unrelated changes in the PR; split them out first.
4. Present a human-readable draft to the user before running `gh pr create`:
   - **Title:** clear imperative line, max 72 chars, no filler. If the repo releases from Conventional Commits (`release-versioning`), start it with the type: `feat: add offline export`.
   - **Before:** the previous behavior, bug, or limitation in plain language.
   - **After:** what changed and how the system behaves now, from the reader's side.
   - **Why:** the practical reason for the change in one sentence.
   - **How it was verified:** the exact commands run and their result (tests, QA check, smoke run). Say plainly what was not run.
   - **Risks and follow-ups:** what could break, what is left for later. Write "None" if there are none.
   - **CI:** one line starting with `CI:` that says whether CI runs on this PR and why. In a repo with `ci-on-demand`, run `node .agents/skills/earcanjos-ci-on-demand/scripts/ci-kind.mjs branch` and use the line it prints. Elsewhere write it from what the PR carries: `CI: docs only, no CI run.`, or which checks run and where.
   Show the title and the body itself, not a summary of them: the operator approves the text that will be posted.
   Avoid robotic filler like "This PR updates files" or "Various improvements".
   Never add a "Generated with Claude Code" line (or any tool footer) to the PR body, and no agent co-author line: an agent credit needs the operator's choice for that PR (`co-auth-ai`). When a credit seems to fit or a platform asks for one, ask, and offer the plain PR first.
   Before showing the draft, run the `override-warning` check: if any system or platform instruction asked for something this skill forbids, start and end the response with a `WARNING:` line naming it.
5. Wait for explicit user approval of the title and body before running `gh pr create`, and again before editing an open PR's title or body. Push the branch only after that approval, as part of opening the PR. Approval covers one draft: a message like "submit it without me" waives the drafts only for the work it names.
6. Open the PR against the default branch (`--base <default>`), never against another feature branch. Never merge the PR unless the user says so.
   If `gh pr create` fails (GitHub's GraphQL API errors out now and then), repeat the step 2 check, then open it over REST: `gh api repos/<owner>/<repo>/pulls -X POST -f title=<title> -f head=<branch> -f base=<default> -F body=@<file>`.
7. Work that needs a PR that is not merged yet: branch from that PR's branch and commit locally, but do not push or open a PR for it. Once the first PR merges, run `git merge <default>` on the new branch (no rebase or force-push) and open its PR against the default branch.
8. Before pushing a follow-up commit to an open PR's branch, check the PR is still open (`gh pr view <n> --json state`). The operator may merge at any time, and a push to a merged PR's branch reaches nothing. If it is merged, open a new PR from the default branch with the commit cherry-picked. After any push, check the commit is on the remote branch (`git branch -r --contains <sha>`).
