## What it does

`release-versioning` sets up a deferred bump. Feature PRs never touch the version or `CHANGELOG.md`. A release tool, usually Release Please, keeps one release PR open with the bump worked out from Conventional Commits since the last tag. Merging that PR is the human gate: it tags and releases. The skill chooses the tool and the file the version lives in for each stack (Node, Python, Go, Rust, Java, PHP, Ruby, plain `version.txt`, multi-package manifests), with GitHub workflows and GitLab and Bitbucket alternatives in `references/`.

## When to reach for it

When wiring versioning into a repo, when version bumps keep conflicting across parallel PRs, when writing a PR title in a repo that releases from Conventional Commits, or when a release PR shows nothing or the wrong version.

## Common questions

**Why did nothing get released?**

Usually the merge method. With squash merges, the PR title is the commit that gets read. With merge commits, every branch commit is read and the PR title is ignored. Validate whichever one the repo actually uses.

**Does it fight `human-commit` and `human-pr`?**

No. Only the first word changes (`feat: ...`). Both skills say so for repos that use this one.

**How do I force a patch, minor or major release?**

Actions, Release Please, Run workflow, and pick the `bump`. The release PR takes that version. To skip a release, leave the release PR open: it keeps collecting merged PRs.

**Do releases run CI?**

Only when the repo's `ci-on-demand` mode for releases is `always` (the default for public repos). Otherwise run the Checks workflow on the release PR's branch before merging it, if you want them.

**Why do the tag, release and changelog counts differ?**

They are three histories. As of v0.16.1 this repo has 20 git tags (`v0.7.0`–`v0.16.1`), 19 GitHub releases (`v0.8.0`–`v0.16.1`; `v0.7.0` is tagged but never released), and 26 `CHANGELOG.md` version sections (`0.1.0`–`0.16.1`; the first eight, `0.1.0`–`0.8.0`, predate tagging and are unbracketed, the 18 later ones are Release Please's linked sections). Say which count you mean whenever you quote one; a new release moves all three.

**Why Release Please everywhere, and not Changesets here?**

One release flow for every repo, public or private, with the same buttons (ADR 0013). Release Please's manifest mode and `node-workspace` plugin cover what Changesets did.

**How do I protect `main` without breaking releases?**

Create the ruleset from `templates/main-ruleset.json` and add a `RELEASE_TOKEN` secret, so the `bump` push still goes through. `references/github.md`, "Protect `main`", has the commands and the test. Do not put the GitHub Actions app on the bypass list: GitHub refuses it.

**How do I publish a package to npm?**

From the release workflow, with npm trusted publishing and no token. A new package is published once by hand before trust can be set. `references/npm.md` has the job, the steps for a new package and the 2FA lock.

**What about Python?**

`release-type: python` updates `pyproject.toml`, `setup.py`, `setup.cfg` and `__init__.py` or `version.py`. Tag-derived versions (hatch-vcs, setuptools-scm) use `simple`. python-semantic-release and Commitizen are the alternatives without a bot or without a gate.

## It's working if

- No feature PR diff touches the version file or `CHANGELOG.md`.
- The release PR's changelog lists every `feat` and `fix` merged since the last tag.
