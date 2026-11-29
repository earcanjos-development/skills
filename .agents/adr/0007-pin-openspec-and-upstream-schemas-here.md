# The OpenSpec version and upstream schemas are pinned here

Date: 2026-11-29. Decided by: the operator ("pin + schema", over keeping our
own `/opsx-*` commands or shipping the schema as our own skill).

## Context

ADR 0004 made OpenSpec's skills tool-generated: the project pins the tool, and
`openspec update` rewrites the skills. Each project chose its own version,
though, and nothing here said which one. mnq sat on 1.14.1 when 2.2.0 was out.

The `intent-driven` schema (`openspec/schemas/intent-driven`) comes from
intent-driven-dev/intent-driven-template. It is not a skill, so the skills lock
does not pin it. mnq and the kit had copies older than upstream v2.0.0, and
nothing reported the drift.

OpenSpec 2.0 dropped the `/opsx-*` commands. Ours were plain OpenSpec output
with no rules of our own (checked 2026-11-29), so nothing was lost by
dropping them.

## Decision

1. This repo pins the version of each tool our projects share. The `pin`
   field on the tool's source in `sources/sources.json` holds it
   (`@fission-ai/openspec` 2.2.0). Each consumer pins exactly that version in
   its own `package.json`, or in its install line when it has no
   `package.json`, and runs the tool's update. The skills stay active in each
   repo as tool output.
2. Upstream schemas are pinned the same way: `schemas[].pin` on the source
   (intent-driven-template `v2.0.0`). Each consumer keeps a whole, unedited
   copy at the path named in `sources/consumers.json`. Rules a project needs
   go in its `openspec/config.yaml`, never in the schema.
3. `check-sources.mjs --all` reports `tool drift` (version) and `schema drift`
   (git tree differs from upstream at the pin), and exits 1 on either.
4. Moving a pin is a PR here that names the consumers to update, plus one PR
   per consumer, in the same way as a skill release.

## Consequences

- mnq (ADR 0095 there) and the kit (v8) move to OpenSpec 2.2.0, drop
  `/opsx-*`, take bulk apply from the lock as `idd-openspec-bulk-apply-change`
  and copy the v2.0.0 schema.
- A new repo with OpenSpec gets an `openspec` entry in `consumers.json` in
  the same PR that gives it a lock.
