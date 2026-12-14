# Web PWA (opt-in)

Patterns for offline-first web apps that run on phones, taken from a
21k-line offline PWA (inquerito-casa). Not in the plugin: install only in
repos that need them (ADR 0004).

Most of the code behind these patterns is published as `@earcanjos/form-*`
(earcanjos-development/form-engine). Each skill's **In code** section names
the package and subpath; form-engine's `llms.txt` and package READMEs list
the functions (ADR 0010). Each skill's **Web platform guidance** section
points at GoogleChrome's `modern-web-guidance`, installed unedited as
`mwg-modern-web-guidance`, with the commands to install it:

```bash
DISABLE_TELEMETRY=1 npx skills add GoogleChrome/modern-web-guidance --skill modern-web-guidance \
  --rename mwg-modern-web-guidance --agent claude-code codex cursor github-copilot opencode -y
```

```bash
DISABLE_TELEMETRY=1 npx skills add earcanjos-development/skills --skill <name> \
  --rename earcanjos-<name> --agent claude-code codex cursor github-copilot opencode -y
```

## Model-invoked

- **[offline-forms](./offline-forms/SKILL.md)**: Forms that survive offline use, private windows and hardened browsers: unanswered vs empty, storage health probes, dirty guards, IndexedDB data-loss traps.
- **[branching-forms](./branching-forms/SKILL.md)**: Show or hide questions from earlier answers: a reactive visible set, removing vs hiding, validating against the visible set, stable option order across languages.
- **[crdt-file-handoff](./crdt-file-handoff/SKILL.md)**: Two offline devices converge with no server: Yjs state exported as a versioned file, confirmed import, idempotency.
- **[i18n-registry](./i18n-registry/SKILL.md)**: i18n without vue-i18n: one locale registry, one JSON per language, filename suffixes from the registry, a two-way orphan test.
- **[brand-theming](./brand-theming/SKILL.md)**: Re-skin per company from one JSON file: generated CSS tokens, no colour literals, a WCAG AA contrast audit that fails the build.
- **[image-pipeline](./image-pipeline/SKILL.md)**: Phone photos that do not exhaust storage: canvas compression with fallback, stored-byte accounting, per-question and per-response limits.
- **[static-maps](./static-maps/SKILL.md)**: Maps with no API key or backend: OSM raster tiles laid out client-side, offline tiles in the Cache API, share links instead of images.
- **[xlsx-export](./xlsx-export/SKILL.md)**: A filled spreadsheet from a styled .xlsx template: clone it, patch input cells, write with the shape intact; @earcanjos/form-xlsx on hucre, never the abandoned npm xlsx.
- **[modern-web-guidance-offline](./modern-web-guidance-offline/SKILL.md)**: Read the guides of `mwg-modern-web-guidance` from its own `guides/` folder when its `npx` commands cannot run. Install with that upstream skill.
