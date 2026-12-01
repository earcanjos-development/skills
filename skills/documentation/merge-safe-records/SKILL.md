---
name: merge-safe-records
description: Keep a repo's running records (changelog entries, handoff status) in one file per change, so parallel PRs never conflict on CHANGELOG.md or a handoff index. Use when writing a changelog entry or a handoff, closing a handoff, when two PRs conflict on a shared record file, or when setting records up in a repo.
---

# Merge-safe records: one file per change

Two PRs conflict when both insert text at the top of the same file. A
changelog entry or a handoff note is never in real conflict with another
one, so the conflict guards nothing: the fix is that no feature PR edits a
shared record file.

| Record | A feature PR writes | Built from it, by `collect` only |
|---|---|---|
| Changelog entry | `changelog.d/<YYYY-MM-DD>-<branch-slug>.md` | `CHANGELOG.md`, newest first |
| Handoff | its own file in `docs/handoffs/`, with `status:` in its frontmatter | the index between the `records:handoffs` markers in `docs/handoffs/README.md` |
| Closing a handoff | `status: "closed"`, `status_note`, `moved_to` in that handoff's frontmatter | the same index |

A repo that releases (a version, tags) takes its changelog from
`release-versioning` instead; the handoff half applies to every repo. Such a
repo passes a config with `"changelog": null`: no fragments, `new` refuses,
`collect` leaves `CHANGELOG.md` alone, and `check --base` lets the release
PR change it.

## The script

`scripts/records.mjs` next to this file: Node 18+, built-in modules only,
nothing to install. Every repo with Node runs it from its root, whatever the
repo's own language. Paths default to the table above; a repo with other paths passes `--config <file.json>` with
any of `changelog` (or `null`, above), `fragments`, `handoffs`, `handoff_index`.

```bash
node <skill>/scripts/records.mjs new <branch>            # start this PR's fragment
node <skill>/scripts/records.mjs handoffs                # live list: open, closed
node <skill>/scripts/records.mjs close <file> --note "EXECUTED <date> (#12 merged)" --moved-to "CHANGELOG, docs/solutions/..."
node <skill>/scripts/records.mjs check --base origin/main  # formats, and no shared-file edits in this branch
node <skill>/scripts/records.mjs collect --write         # fold fragments, rebuild the index
node <skill>/scripts/records.mjs collect --index-only --write  # rebuild the index only
```

`<skill>` is where the repo installed this skill, e.g.
`.agents/skills/earcanjos-merge-safe-records`.

## In a feature PR

1. Write the changelog entry with `new`, then fill it in. Same content as a
   changelog section: a `## <date> (<topic>)` heading, then Before, After,
   Tests. One fragment per PR; a second one for an unrelated change is fine.
2. A handoff PR adds the new handoff with `status: "open"` and closes the
   previous one with `close`. It does not touch the index.
3. Before opening the PR, run `check --base <default branch>`. It fails if
   the branch edits `CHANGELOG.md` or the index.

## Collect

`collect --write` is the only writer of the shared files, in a PR of its
own (`docs: collect records`) or straight on the default branch where the
operator allows it. It folds every fragment into the changelog, deletes
them, and rebuilds the index from the handoffs' frontmatter. When to run it
is the repo's choice: weekly, at each handoff, before a release. Between
runs, `handoffs` is the live list and `changelog.d/` holds the newest
entries; say so at the top of the index.

`collect --index-only --write` rebuilds the index and leaves the fragments
for the next full `collect`. Use it, in a PR of its own, when the index
should show a handoff change now and the changelog fold can wait. `check
--base` accepts that PR: the index differs from the base only between the
markers, and that block is exactly what `collect` builds.

## Setting it up in a repo

1. Install the skill (`skills:add`) so the script is in the repo for every
   clone.
2. `node <skill>/scripts/records.mjs migrate-handoffs` (dry run, then
   `--write`): files named in the index's first section become open, rows of
   its `| file | status | moved to |` table become closed with that note,
   anything else is closed as "closed (before records)".
3. Replace the index's hand-kept lists with the two marker lines (copy them
   from `START`/`END` in `records.mjs`), keep the hand-written intro, run
   `collect --write`.
4. Add `changelog.d/README.md` saying what goes there, and one line under
   the changelog's title pointing at it.
5. Change the repo's rules (`AGENTS.md`, its handoff and changelog
   checklists) from "edit CHANGELOG.md / the index" to this skill. Wire
   `check` into the repo's local QA (an npm script, or a QA tool entry that
   runs `node <skill>/scripts/records.mjs check`).

## Works with

- `ce-compound` (compound-engineering): its "update the changelog" step
  writes a fragment; its solution docs are already one file per lesson. In a
  repo with `"changelog": null` there is no fragment: the change's entry is
  its Conventional Commit PR title (`release-versioning`), and the detail
  goes in the PR body (`human-pr`). Point the repo's `AGENTS.md` at that, so
  older notes that say "update CHANGELOG.md with every change" do not win.
- `ce-handoff`: write the handoff it produces, add `status: "open"` to the
  frontmatter, close the previous one.
- `human-commit` / `human-pr`: the fragment's Before / After is the same
  text as the commit and PR body.
