---
title: Make Release Please bump any file with the x-release-please-version marker and a generic extra-file entry
date: 2026-12-14
category: solutions/workflow-issues
module: release automation (Release Please)
problem_type: workflow_issue
component: development_workflow
severity: medium
applies_when:
  - a version-bearing file (llms.txt, a state line, a manifest) must track the repo's release version
  - wiring Release Please into a repo whose LLM-facing docs name a version
  - a release PR must update a file beyond package.json, plugin.json and a marked README line
retire_when: "release-please changes the generic updater or the marker annotations; re-check the extra-files section of its docs/customizing.md"
tags: [release-please, llms-txt, version-drift, extra-files, x-release-please-version]
---

# Make Release Please bump any file with the x-release-please-version marker and a generic extra-file entry

## Context

`llms.txt`'s version line was hand-maintained, and it drifted at every release:
the line said 0.14.1 while 0.16.0 shipped (three releases stale), the Wave 2
records PR corrected it to 0.16.1, and it drifted again at 0.16.2 before #108
fixed it to 0.16.3. Release Please was already bumping `package.json`,
`.claude-plugin/plugin.json` (a `json` extra-file on `$.version`) and
`README.md` (a `generic` extra-file) — release #107's commit touched all of
them — but `llms.txt` carried no marker and no extra-files entry, so the
LLM-facing map's one version claim went stale every time. The v2 catalog
named the pattern (SK-045): "Release Please bumps `package.json`,
`plugin.json` and the README's marked line but not `llms.txt`."

## Guidance

The recipe, proven by `README.md:6` in this repo since release #107:

1. **Mark the line.** Put the version on its own line with the inline
   annotation, in the same shape as the proven one:

   ```text
   Version 0.16.3 <!-- x-release-please-version -->.
   ```

   The generic updater replaces the version-shaped value **on that line
   only**. Keep exactly one version-shaped token on the line — a prose line
   carrying several numbers invites a wrong edit. This was SK-045's own risk
   note: "keep the line's shape identical to the README's".

2. **Add the extra-files entry** to `release-please-config.json` under the
   package:

   ```json
   { "type": "generic", "path": "llms.txt" }
   ```

   For JSON files, the `json` updater with a jsonpath is the precedent
   (`.claude-plugin/plugin.json`, `$.version`).

3. **Path resolution.** Extra-files paths resolve **relative to the package
   path**; a leading slash means repository root; `../` and `~` are rejected
   (release-please's `addPath`, `src/strategies/base.ts`, confirmed against
   its docs on 2026-12-14). Single-package repos use the bare relative path.
   A linked-versions monorepo attaches the entry to the anchor component with
   the leading slash: form-engine attaches `/llms.txt` to `packages/forms`,
   the component its release-as job reads, so every group release bumps the
   file once.

4. **Merge the mechanism PR before the open release PR.** Release Please
   regenerates the release PR on the next push to main, so it picks the new
   file up: this repo's #110 must merge before release PR #109 for 0.16.4 to
   ship the `llms.txt` diff. SK-045's verify is exactly that: "the next
   release PR contains an `llms.txt` diff changing only the version".

## Why This Matters

Without the mechanism, every release leaves a stale version claim in the file
agents are told to read first, and each hand-fix is its own docs PR that
triggers a release in turn (a docs PR cuts a patch release, so the fix for a
stale version number itself spins a new version). The mechanism makes the
release PR maintain the claim with the files it already bumps.

## When to Apply

- A repo gains an `llms.txt` or any LLM-facing doc that names a version.
- Any file must mirror the release version (a state line, a manifest).
- A repo adopts Release Please while carrying version-bearing docs.

## Examples

Three wirings, one session (all three PRs pending merge at writing):

- **skills #110** — the marker on `llms.txt`'s version sentence plus
  `{"type": "generic", "path": "llms.txt"}` under the single-package `.`
  entry.
- **form-engine #48** — the repo's first version line ever
  (`Version 0.6.2 <!-- x-release-please-version -->.`, the linked version all
  `@earcanjos/*` packages share) plus `{"type": "generic", "path": "/llms.txt"}`
  on the `packages/forms` anchor.
- **viabilidade #46** — `Version 1.2.5 <!-- x-release-please-version -->.`
  plus the entry under its single-package `.`.

## Related

- `skills/engineering/release-versioning` — the estate's release skill this
  recipe lives under.
- The v2 catalog's SK-045 row (in-flight state and PR references) and SK-054
  (verify every link and claim in `llms.txt` — the check that could assert the
  marker survives edits).
- form-engine's `docs/solutions/workflow-issues/npm-trusted-publisher-activation.md`
  — the neighboring release-workflow note, in that repo.
