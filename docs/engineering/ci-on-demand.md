## What it does

`ci-on-demand` runs CI only when a change needs it or someone asks. One script, `ci-kind.mjs`, sorts a branch into `docs`, `code`, `infra` or `release` from its paths and knows whether that kind runs CI in this repo. The same script runs in the git pre-push hook, in a Claude Code hook that blocks a PR without a `CI:` line, and in the GitHub workflows, which label each PR (`kind:*`, `needs-ci`) and report one `ci-result` check. Optional checks (the gates, a smoke test of production URLs) live in `checks.yml` as parallel jobs you start by hand or call from another workflow.

## When to reach for it

When wiring CI into a repo, when build minutes or waiting time run short, when writing the `CI:` line of a PR, or when adding a check that should exist but not run by default, like a post-deploy check.

## Common questions

**How do I run CI on one PR?**

Add the `ci` label. It runs now and on later pushes until you remove the label. Or open Actions, **Checks**, Run workflow, and tick what to run.

**My repo is private and I pay for nothing. What do I get?**

One of three tiers, all free as long as the Actions spending limit stays at $0. GitHub Free refuses branch protection on private repos, so nothing can block a merge; the local pre-push gates do that job, and Release Please still cuts releases (about a minute per merge).

- `private:free`: no PR workflow at all (0 minutes per PR); the PR title is checked on your machine; checks run on GitHub only when you start them by hand.
- `private:minimal`: one small job per code PR push (about 1 minute) labels the PR and runs the checks when you add the `ci` label.
- `private:medium`: as minimal, plus the PR title check on GitHub, and release PRs always run the checks.

Set one with `node .agents/skills/earcanjos-ci-on-demand/scripts/ci-setup.mjs apply --budget private:minimal`. `ci-setup.mjs detect` tells you whether a repo needs a `private:*` tier.

**How do I set up another repo the same way?**

Install the skill, then run `ci-setup.mjs apply --budget <budget>` in that repo. `ci-setup.mjs check` tells you later whether the repo still matches its budget.

**Does it work with branch protection?**

Yes. Require the `ci-result` check only. It reports on every PR and passes when the checks passed or were not needed. Do not add `paths-ignore` in that case.

**Where do the rules live?**

In `ci-kind.mjs`, with tests, plus the repo's `.github/ci-on-demand.json` (budget, per-kind modes, paths, the gates command, smoke URLs). The hooks and workflows run the script from the installed skill, so `npx skills update` upgrades all of them.

**What does a skipped PR cost?**

About two billed minutes per push: the classify job and `ci-result`. On the `private:*` tiers: none (`free`), about one (`minimal`) or two (`medium`), and nothing for a docs-only PR.

## It's working if

- A docs-only PR gets `kind:docs` and a green `ci-result` without the checks running.
- A code PR in a private repo gets `needs-ci`; adding the `ci` label runs the checks.
- Pushing a docs-only branch skips the local gates; pushing code runs them.
- `gh pr create` without a `CI:` line is blocked in Claude Code.
- `ci-setup.mjs check` prints "matches budget" followed by the repo's budget.
