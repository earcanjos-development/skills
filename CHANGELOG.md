# earcanjos-skills

## 0.3.0

### Minor Changes

- New buckets and a home for upstream sources (ADR 0004).

  - `documentation/docs-hygiene` (always-on, in the plugin): keep hand-written docs from drifting.
  - Opt-in buckets, never in the plugin; install per project with `--skill <name> --rename earcanjos-<name>`:
    - `web-pwa/`: `offline-forms`, `branching-forms`, `crdt-file-handoff`, `i18n-registry`, `brand-theming`, `image-pipeline`, `static-maps` (from inquerito-casa, with the `survey-` prefix dropped).
    - `multi-agent/`: `adversarial-review-runner`, our protected cross-family review on top of `idd-adversarial-authoring`.
  - `sources/`: one page per upstream (mattpocock, unlearn, compound-engineering, intent-driven, OpenSpec, modern-web-guidance, fallow) plus `sources.json`. `scripts/check-sources.mjs --lock <skills-lock.json>` reports the latest upstream and stale pins.
  - `scripts/link-skills.sh` now links only the skills listed in `plugin.json`.

## 0.2.0

### Minor Changes

- refactor-update-shared-methods keeps only the rule: find the owner module before writing, call its method, write no twins, move twins into the owner. The `scripts/shared_methods.py` script and the `templates/` (registry schema, pack README, Python test) are removed, and the `install` mode with them (ADR 0003). Only substack-dumper used that machinery, and it now owns its copy. A project that vendored the script keeps working, but the skill no longer updates it. The skill runs whatever check a project names in its `AGENTS.md`, and works the same in any stack.

## 0.1.0

- First release: `human-commit`, `human-pr`, `refactor-update-shared-methods` (engineering) and `override-warning` (productivity), shipped as a Claude Code plugin and through skills.sh.
