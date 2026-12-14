# Concepts

Shared domain vocabulary for this project — entities, named processes, and
status concepts with project-specific meaning. Seeded with core domain
vocabulary, then accretes as ce-compound and ce-compound-refresh process
learnings; direct edits are fine. Glossary only, not a spec or catch-all.

## Session records

### Handoff
The one record format a work session leaves for its successor: what is done,
what is open, and the exact next steps, written as a dated document under
`docs/handoffs/` with `ce-handoff/v1` frontmatter.

A handoff is born open and is closed only when the work it names has landed.
Once closed it is kept as evidence forever and its body is never edited, so a
flaw found in a closed handoff is corrected in the successor handoff or a
learning, never in place. Open items a session cannot finish are carried into
the next handoff by copying them forward.

The two early `docs/HANDOUT-*.md` briefing documents predate this format
(ADR 0018). They are kept as historical documents only, not state; their
bodies stay as written and open items live in the successor handoff.

## Skills distribution

### Vendored skill
A committed copy of a skill installed inside a consuming repo, produced by the
skills source repo's install tooling.

The copy is the distribution: nothing is shared at runtime, every consumer
repo carries its own files, and an update lands as an ordinary PR in each
consumer repo. A consumer repo never edits its vendored copies; changes are
made once in the skills source and re-installed everywhere.

### Skill pin
The per-skill record each consumer repo keeps, naming the exact source commit
its vendored copy was installed from.

Two checkouts of the same repo at the same pin hold identical skill content,
and pins are changed by the install tooling - installing, upgrading, or
removing a skill - rather than by hand-editing the lock.

### Consumer repo
A repo that vendors skills from the shared skills source, and receives them
solely through its own PRs.

After a skills upgrade merges, a consumer repo's local checkout must absorb the
upgrade itself - the checkout, not the PR, is where stale copies and leftover
install output accumulate.
