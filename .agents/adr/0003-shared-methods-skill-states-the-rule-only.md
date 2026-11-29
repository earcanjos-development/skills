# The shared-methods skill states the rule; projects own any tooling

Date: 2026-11-29. Decided by: the operator (option B).

## Context

`refactor-update-shared-methods` came from substack-dumper (its
clone-cleanup-1 handoff, sections 4 and 6). The operator asked for rules an
agent reads before writing code: where code belongs, and which repo method
to call instead of a library or a twin, because agents kept writing copies
(pyscn found 25 clone groups there).

Version 0.1.0 shipped two things as one skill: that rule, and the machinery
substack-dumper built to enforce it (a `registry.json` schema, a stdlib
Python script projects vendor byte for byte, generated Compound Engineering
pack rules, an allowlist, a test template). Only substack-dumper used the
machinery. Its examples were substack-dumper concepts, it was Python only,
and fixes to it (duplicate JSON keys, 2026-11-28) were substack-dumper
details shipped from here. The TypeScript handoff (2026-11-27) would have
had to port all of it before any other repo could use the rule.

## Decision

The skill keeps only what holds in every repo: find the owner before
writing, call its method, write no twins, move a twin into its owner when
one is found, record the owner where the project keeps such rules. It ships
no script, schema or template.

A project that wants enforcement builds it itself and names it in its own
`AGENTS.md`; the skill runs whatever check the project names. substack-dumper
keeps its registry, script and test as its own code (its PR on branch
`refactor/shared-methods-owned-here`).

## Consequences

- Version 0.2.0 removes `scripts/` and `templates/` from the skill. A
  project that vendored the script now owns its copy.
- The duplicate-keys handoff moves to substack-dumper; the fix landed there.
- The TypeScript handoff's decisions 1-4 (scan paths, script language, test
  template, clone detector) no longer apply to this repo. Decisions 5-6
  (local project skills, order against the kit move) still stand.
- If a second project builds the same machinery, extract it then, from two
  real copies, in a new ADR.
