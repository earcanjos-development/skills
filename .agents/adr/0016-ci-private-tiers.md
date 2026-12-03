# Three no-cost CI tiers for private repos without branch protection

Date: 2026-12-03. Decided by: operator, in the substack-dumper session
("we want to avoid any costs... when a REPO is PRIVATE to have different
settings, easy templates ... a Private repo, with no Budget, and still do
the best we can regarding CI, releases"; "those budget ... should be made
available through scripts, so we can use those in different repositories";
"private:free, private:minimal, private:medium ... in all cases we want
free things").

## Context

- ADR 0013 made the PR workflow "ready for branch protection": a `ci-result`
  check on every PR, and no `paths-ignore`.
- substack-dumper, inquerito-casa and viabilidade are private on GitHub
  Free. On 2026-12-03 `branches/main/protection` and `rulesets` answered
  403 ("Upgrade to GitHub Pro or make this repository public"). The
  operator dropped the required check rather than pay or go public.
- On such a repo `ci-result` costs about a billed minute per PR push and
  protects nothing, and every docs-only PR still runs the classify job.
- Setting a repo up meant copying templates by hand, once per repo, with
  nothing to show later that a repo had drifted.

## Decision

1. **Three budgets for a private repo without branch protection**, all
   with no `ci-result` job, the local pre-push gates as the enforcement,
   Release Please on merge (ADR 0013 item 8) and the Actions spending limit
   at $0 so GitHub stops instead of billing:
   - `private:free`: no PR workflow (0 minutes per PR). The PR title is
     checked locally (`ci-kind.mjs title`, also in the Claude Code hook);
     checks run on GitHub only by hand.
   - `private:minimal`: the classify job on code PRs (about 1 minute per
     push), docs-only PRs skip it; checks on the `ci` label; titles checked
     locally.
   - `private:medium`: minimal plus the PR title workflow, and release PRs
     always run the checks.
   `private` (a plan with protection) and `public` are unchanged.
2. **Budgets are set up by a script, not by hand.**
   `ci-on-demand/scripts/ci-setup.mjs` (stdlib, tested) runs from the
   installed skill in any repo: `detect` asks GitHub which budget fits,
   `plan` shows what would change, `apply` writes the config budget and the
   budget's workflows and hook (with `--force` it also deletes the workflows
   the budget does not use), and `check` exits 1 when a repo no longer
   matches its budget. `checks.yml` and `pr-title.yml` are written once and
   then belong to the repo.

## Consequences

- A repo that moves to a paid plan or goes public reruns `detect` and
  `apply --budget <new> --force`.
- On `private:free` and `private:minimal` a PR opened from the GitHub web
  page has no title check; the squash title can still be fixed before
  merging.
- Not breaking: existing configs keep their budget, and nothing changes in
  a repo until `apply` runs there.
