---
title: Restore a stale consumer checkout after a skills upgrade by verifying untracked files against origin before removing them
date: 2026-12-10
category: solutions/workflow-issues
module: skills distribution checkouts
problem_type: workflow_issue
component: development_workflow
severity: medium
applies_when:
  - a skills upgrade PR has been merged into a consumer repo
  - "git status shows modified tracked files under .agents/skills/ or .claude/skills/"
  - "git pull --ff-only aborts on untracked files that origin now tracks"
  - untracked paths under the skills directories need triage before any deletion
tags: [git, skills-lock, checkout-restore, untracked-files, skills-upgrade]
---

# Restore a stale consumer checkout after a skills upgrade by verifying untracked files against origin before removing them

## Context

The earcanjos org distributes shared agent skills to about six repos as
script-vendored copies committed inside each repo. `skills-lock.json` pins a
source commit per skill, and `npm run skills:add` / `npm run skills:upgrade`
install them. Nothing is shared at runtime: every consumer repo carries its own
copy of the skill files, so an upgrade has to land as an ordinary PR in each
repo, and each repo's checkout has to absorb it.

That is where the recurring mess comes from. After a skills upgrade PR merges,
a consumer checkout is often left in a mixed dirty state: tracked files
modified, with content duplicating what the merged PR already carried, plus
untracked files. The untracked ones are not one population. Some are duplicates
of files the merged PR taught origin to track. Others are genuine leftovers
from older installs that origin never tracked at all. Both look identical in
`git status`.

The solved instance is viabilidade on 2026-12-10. Local main was two commits
behind origin. Per this session's run, the dirty state was six modified tracked
files under
`.agents/skills/` plus `skills-lock.json` (218 insertions), and a set of
untracked files - every path in this list is in the viabilidade consumer repo,
not this one, and the untracked duplicates among them were later removed by the
restore this doc records: `earcanjos-ci-on-demand/scripts/ci-setup.mjs`,
`ci-setup.test.mjs`, `templates/workflows/ci-minimal.yml`,
`templates/workflows/pr-title.yml`, `earcanjos-release-versioning/references/npm.md`,
`templates/main-ruleset.json`, and the untracked directory
`.agents/skills/modern-web-guidance/` at 2.5 MB (kept, not removed).

The instruction that had been carried forward for this checkout was
incomplete. The rollout-14 handoff, section 3, item 5, at
`docs/handoffs/2026-12-04-skills-rollout-14-handoff.md:74-76`, said only:

```
5. **viabilidade checkout**: the main checkout has uncommitted edits under
   `.agents/skills/earcanjos-ci-on-demand/`. If `git diff` matches what #21
   merged, `git restore .agents`.
```

`git restore` covers modified tracked files. It says nothing about the
untracked files, and those are what block the pull. The instruction's gating
style was already known to be thin before this instance: the session that
authored it consistently gated cleanup on cleanliness checks rather than
assumptions, but never spelled out how to verify the diff, what to do with
untracked files, or what to do when the diff does not match (session history).

## Guidance

Treat "untracked" as a statement about git's index, never about where a file
came from. Before removing any untracked path, ask origin what it knows about
that path.

Restore the tracked modifications first, since those are unambiguous:

```bash
git restore .agents skills-lock.json
git pull --ff-only
```

If the pull aborts with "The following untracked working tree files would be
overwritten by merge", discriminator per untracked path, before deleting
anything:

```bash
# path IN origin/main: the local untracked file duplicates merged content, safe to rm
git ls-tree origin/main -- <path>

# directory absent (0 files): genuine local leftover, NOT safe to delete
git ls-tree -d origin/main -- <dir>/
git ls-tree origin/main -r --name-only -- <dir>/ | wc -l
```

An empty `ls-tree` output means origin has never tracked that path. A non-empty
output means origin has the content already, and the local copy is redundant.

When the duplicate is a tracked file whose content you are about to throw away,
verify byte identity as well, not just path presence:

```bash
git show origin/main:skills-lock.json | diff - skills-lock.json
```

No diff output means the local copy was byte-identical to origin's at that
moment. Only then restore it. (A later install that adds its own lock entry
makes the same command print a diff again - byte identity is a property of the
restore moment, not of the file pair.)

Remove only the paths origin tracks, then pull again:

```bash
rm <only the origin-tracked duplicates>
git pull --ff-only
```

Anything origin does not track stays on disk and becomes a deliberate
follow-up decision, made with the file in hand, not a side effect of unblocking
a pull.

## Why This Matters

There are two naive completions of the gap, and both cost something.

The first is to stop at `git restore .agents`, as the carried instruction
implied. That unblocks nothing: the pull still aborts, because the conflict is
with untracked files, which restore does not touch. The checkout stays stuck
and the next session rediscovers the same state.

The second is worse. Faced with an aborted pull, the obvious unblock is
`git clean -fd`, which removes every untracked file. In this repo that would
have deleted `.agents/skills/modern-web-guidance/`, 2.5 MB that origin never
tracked. It was not garbage: viabilidade's committed `skills-lock.json` still
references it: the `mwg-modern-web-guidance` entry (lines 60-67 of the
pre-restore checkout; 52-59 on origin/main, where a later install added a new
entry above it) pins the
upstream `GoogleChrome/modern-web-guidance` source, not a commit of this repo,
and `earcanjos-modern-web-guidance-offline` sits at lines 28-35. The file set
was an older install of the same corpus, not a duplicate of anything origin
carried (its guides are gitignored and never committed), so silent deletion
would have broken a reference with no error message anywhere.

That is the durable point: `git clean` is a plausible, tidy-looking command
whose damage is invisible until something later fails to resolve a skill. The
discriminator costs two git calls per path and turns a guess into a fact.

The reason this will recur is structural. The incomplete instruction lives in
a closed handoff body, and the repo convention forbids editing a closed handoff
(`docs/handoffs/README.md`: "A closed handoff is not deleted and its body is
never edited after that"). The gap cannot be patched in place. It gets carried
forward, verbatim, into the next session, so the next skills upgrade in any
consumer repo meets the same mixed state with the same partial advice. No prior
session had actually run the restore end to end - the instruction was written
from a distance, never road-tested (session history) - so the untracked-file
abort was guaranteed to surprise the first session that did.

## When to Apply

- Any consumer repo, right after a skills upgrade PR merges into its main.
- Any checkout whose pull blocks on "untracked working tree files would be
  overwritten by merge".
- Before running `git clean` in a repo that vendors skills, or anywhere
  untracked files might be install output rather than scratch.
- When carrying forward a handoff item that says to restore or clean a
  checkout: check whether it accounts for untracked files before following it.

## Examples

The viabilidade checkout, before:

```bash
git restore .agents skills-lock.json
git pull --ff-only
# error: The following untracked working tree files would be overwritten by merge:
#   .agents/skills/earcanjos-ci-on-demand/scripts/ci-setup.mjs
#   ... (ci-setup, ci-kind, templates)
# Please move or remove them before you merge.
# Aborting
```

Per this session's run, the abort listed the ci-setup and templates files.
(The ci-kind files in the same directory were tracked modifications, cleared
by the restore, not part of the untracked conflict.) Discriminating those
paths:

```bash
git ls-tree origin/main -- .agents/skills/earcanjos-ci-on-demand/scripts/ci-setup.mjs
# non-empty: origin/main tracks it, so the local copy is a duplicate
```

The same check on the untracked directory:

```bash
git ls-tree -d origin/main -- .agents/skills/modern-web-guidance/
git ls-tree origin/main -r --name-only -- .agents/skills/modern-web-guidance/ | wc -l
# 0
```

Zero files. Origin never tracked that directory, so it is a genuine local
leftover and was kept, not deleted. The saved 2.5 MB is the whole point of the
discriminator: the same command that would have removed the harmless duplicates
would have removed this too.

After removing only the origin-tracked duplicates:

```bash
rm .agents/skills/earcanjos-ci-on-demand/scripts/ci-setup.mjs
# ... only the other paths that origin/main tracks
git pull --ff-only
# succeeded: checkout now at origin/main
```

The checkout ended clean at origin/main, with the modern-web-guidance directory
still present and pending a separate decision. The skills-lock content check was
done the same way before restoring:

```bash
git show origin/main:skills-lock.json | diff - skills-lock.json
# no output: byte-identical (at the restore moment, before later installs)
```

As of this writing, the leftover directory itself has no recorded resolution;
per this session's conclusion it was kept for a follow-up, not cleaned.

## Related

- `docs/handoffs/2026-12-04-skills-rollout-14-handoff.md` (section 3, item 5,
  closed): carries the prior, incomplete instruction. Cross-reference only -
  a closed handoff's body is never edited, so the correction lives here.
- `docs/handoffs/2026-12-09-security-audit-handoff.md` (being closed by the
  same PR that adds this learning, as of this writing): carried the same
  restore item; the restore has now
  been run end to end, and its carried wording is superseded by this doc.
- `docs/handoffs/2026-12-10-security-audit-wiring-handoff.md`: the successor
  handoff; its Gotchas section points here, and it records the leftover
  directory's pending decision.
