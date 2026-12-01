## What it does

`merge-safe-records` stops parallel PRs from conflicting on `CHANGELOG.md` and the handoff index. Each PR writes its changelog entry as its own file in `changelog.d/`, and each handoff keeps its open or closed state in its own frontmatter. One step, `collect`, builds `CHANGELOG.md` and the handoff index from those files. A bundled script (`scripts/records.mjs`, Node built-ins only, nothing to install) creates fragments, closes handoffs, lists them, checks a branch and collects.

## When to reach for it

The agent reaches for it when it writes a changelog entry or a handoff, closes a handoff, or sees two PRs conflict on a record file. You can also type `/merge-safe-records`, for example to set it up in a new repo.

## Common questions

**Why not just resolve the conflict?**
Two changelog entries never really disagree, so resolving the conflict is always "keep both". A guard that always gets the same answer is friction, not safety.

**Would a timestamp in the heading help?**
No. Git conflicts on where the text goes, not on what it says. Two entries added at the top of the same file conflict whatever their headings say.

**Who runs `collect`, and when?**
Whoever the repo names, in a PR of its own: weekly, at each handoff, or before a release. Between runs, `records.mjs handoffs` is the live list of handoffs and `changelog.d/` holds the newest entries. `collect --index-only` rebuilds just the handoff index and leaves the changelog entries for the next full run.

**What about repos that release?**
Their changelog comes from `release-versioning` (Release Please or Changesets). The handoff half of this skill still applies.

**Does it replace `ce-compound` or `ce-handoff`?**
No. It says where their output goes: the changelog step of `ce-compound` writes a fragment, and a `ce-handoff` file gets a `status:` line.

## It's working if

- No two open PRs touch `CHANGELOG.md` or `docs/handoffs/README.md`.
- `records.mjs check --base origin/main` passes on every feature branch.
- `records.mjs handoffs` shows exactly the handoffs you consider open.
