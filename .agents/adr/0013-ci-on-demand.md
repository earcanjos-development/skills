# CI on demand, enforced by shared scripts, with Release Please everywhere

Date: 2026-12-01. Decided by: operator, in the skills rollout-8 session
("I just want to avoid build minutes when not needed"; "I don't trust any
AGENTS.md for that ... hooks, agent hooks, git hooks, and workflows on
GitHub, all having scripts that can be tested, verified, upgraded and shared
across repos"; "Go with release-please EVERYWHERE").

## Context

- inquerito-casa used about 165 Actions minutes in November 2026. 71 of
  them re-ran the PR gates on every push to `main` and published GitHub
  Pages, which nobody uses in a private repo. A docs-only PR (#22) still ran
  the full verify twice.
- skills is public (Actions minutes are free). inquerito-casa, viabilidade
  and substack-dumper are private (minutes come from the account's quota).
  The private repos have no branch protection today (GitHub Free), but the
  workflows must also work where it is on.
- Earlier handoffs said "no CI credits". The operator corrected that: CI is
  wanted, on GitHub or elsewhere, but only when it pays, and never by
  default. Even a minor release may ship without CI when several PRs are
  being batched.
- Rules that live only in `AGENTS.md` or in a skill's prose are followed by
  some agents and not others.

## Decision

1. **A new always-on skill, `engineering/ci-on-demand`.** One script,
   `scripts/ci-kind.mjs` (stdlib, tested), classifies a change as
   `release`, `infra`, `docs` or `code` from its paths, and holds the mode
   of each kind (`always` or `on-request`). The git pre-push hook, the
   Claude Code PreToolUse hook and the GitHub workflows all call it from the
   installed skill, so `npx skills update` upgrades them together and they
   never disagree.
2. **Nothing runs by default unless the repo says so.** Budgets set the
   defaults: `private` puts every kind on request; `public` runs `release`
   and `infra` always. A repo overrides per kind in
   `.github/ci-on-demand.json`.
3. **Asking is cheap and visible.** The PR workflow labels every PR
   `kind:<kind>`, adds `needs-ci` when the checks were skipped, and runs
   them when the PR carries the `ci` label. `checks.yml` holds the optional
   checks as parallel jobs (gates, a smoke check of production URLs, more
   later), started by hand or called by other workflows, so a post-deploy
   pipeline is a call away when it is needed.
4. **Ready for branch protection.** The PR workflow always reports one
   `ci-result` check, green when the checks passed or were not needed.
   `paths-ignore` is allowed only in repos without required checks. The
   decision depends only on the commit and its labels, so a later run
   cannot hide an earlier failure.
5. **"CI" means one command.** `gates` in the config is what the pre-push
   hook, the `verify` job and a person run.
6. **The PR says what ran.** `human-pr` needs a `CI:` line; the Claude Code
   hook blocks `gh pr create` without one and suggests it.
7. **No re-run after merge, no Pages by default.** A merged PR was checked
   (or deliberately not); the release checks what ships. Workflows that
   re-run the gates on every push to `main` go. GitHub Pages is off in
   private repos; public repos may use it.
8. **Release Please in every repo, public and private.** The release
   workflow gets a manual run with a `bump` choice (`patch`, `minor`,
   `major`) that sets the next release PR's version, and a `checks` choice;
   for the `release` kind the repo's mode decides whether checks run before
   the deploy. This repo moves from changesets to Release Please.
   Implemented in `release-versioning` in a follow-up PR.
9. `deploy-on-release` rule 5 ("CI on pull requests runs the gates")
   becomes: PRs are checked on demand (`ci-on-demand`).

## Consequences

- A skipped PR still costs about two billed minutes per push (classify and
  `ci-result`). Repos without branch protection can cut that with
  `paths-ignore`.
- Each repo adopts it in its own PR: workflows, config, hooks, removal of
  the old PR and push-to-`main` triggers. inquerito-casa and viabilidade
  first; substack-dumper with its Release Please setup.
- The scripts run from `.agents/skills/earcanjos-ci-on-demand/`, so a repo
  must commit its installed skills there (all of ours do).
- This repo's PR titles become Conventional Commits once Release Please
  lands here (`human-pr` already covers that case).
