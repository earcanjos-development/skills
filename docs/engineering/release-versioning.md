## What it does

`release-versioning` sets up a deferred bump. Feature PRs never touch the version or `CHANGELOG.md`. A release tool, usually Release Please, keeps one release PR open with the bump worked out from Conventional Commits since the last tag. Merging that PR is the human gate: it tags and releases. The skill chooses the tool and the file the version lives in for each stack (Node, Python, Go, Rust, Java, PHP, Ruby, plain `version.txt`, multi-package manifests), with GitHub workflows and GitLab and Bitbucket alternatives in `references/`.

## When to reach for it

When wiring versioning into a repo, when version bumps keep conflicting across parallel PRs, when writing a PR title in a repo that releases from Conventional Commits, or when a release PR shows nothing or the wrong version.

## Common questions

**Why did nothing get released?**

Usually the merge method. With squash merges, the PR title is the commit that gets read. With merge commits, every branch commit is read and the PR title is ignored. Validate whichever one the repo actually uses.

**Does it fight `human-commit` and `human-pr`?**

No. Only the first word changes (`feat: ...`). Both skills say so for repos that use this one.

**This repo uses Changesets. Why not everywhere?**

Changesets suits a JS monorepo publishing packages that depend on each other, or a repo where each change gets a hand-written line. For one package in any language, Release Please needs no per-PR file.

**What about Python?**

`release-type: python` updates `pyproject.toml`, `setup.py`, `setup.cfg` and `__init__.py` or `version.py`. Tag-derived versions (hatch-vcs, setuptools-scm) use `simple`. python-semantic-release and Commitizen are the alternatives without a bot or without a gate.

## It's working if

- No feature PR diff touches the version file or `CHANGELOG.md`.
- The release PR's changelog lists every `feat` and `fix` merged since the last tag.
