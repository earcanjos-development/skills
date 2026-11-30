# Fallow pinned here, with an AGENTS.md base for our TypeScript repos

Date: 2026-11-30. Decided by: operator ("fallow as a skill for our
typescript repos ... the template would come from here as base structure,
and AGENTS.md adds particularities per repo"), with the details below
chosen by the agent.

## Context

viabilidade is our only repo with fallow (3.51, its PR #3). `fallow agent
install` found no `AGENTS.md` there, so it wrote its own scaffold. The result
has empty "Project Overview", "Commands" and "Agent Rules" sections and the
task map twice: once in the scaffold, once in its marked hooks block.
Nothing here said which fallow version to use. viabilidade's `^3.51.0` ran
a 3.48.0 binary from a stale `node_modules`.

Tested on 2026-11-30 with fallow 3.48 and 3.51: when `AGENTS.md` exists,
`fallow agent install` appends only its marked block and leaves the rest of
the file as it was. Reruns change nothing.

A survey on 2026-11-30 (fallow 3.51, no config) found these existing
findings: inquerito-casa 55 dead-code and 2.1% duplication, mnq 108 and
2.8%, form-engine 3 and 0%, viabilidade 0 and 2.0%.

## Decision

1. Fallow is a tool we pin here like OpenSpec (ADR 0007): `pin: "3.51.0"` on
   the `fallow` source. A consumer pins the exact version (no range) and gets
   a `fallow: { package }` entry in `consumers.json`. `check-sources.mjs --all`
   now checks every pinned tool per consumer, keyed by the source id, and
   reports `tool drift` or `tool missing`.
2. A new always-on skill, `engineering/fallow-baseline`, sits on top of
   upstream `fallow-setup` without editing it (ADR 0004). It holds the pin
   rule, `templates/AGENTS.md` (our base sections) and the order: write
   `AGENTS.md` first, then run `fallow agent install`, so fallow adds only
   its marked block. Each repo fills in the template's sections and adds its
   own details there. It never writes inside fallow's markers.
3. The fallow skills stay tool-generated. We do not copy them here.
4. Adoption does not wait on cleanup. The audit gate blocks only new
   findings. Each setup PR lists the existing counts.

## Consequences

- viabilidade moves to the exact pin and gets its `AGENTS.md` rebuilt from
  the template (one PR).
- inquerito-casa, mnq and form-engine adopt fallow one PR at a time. mnq
  merges through `npm run mnq -- pr`, and its `AGENTS.md` is hand-written,
  so it only takes the missing sections. form-engine has no skills lock yet.
- Moving the fallow pin works like a skill release: a PR here, then one PR
  per consumer.
