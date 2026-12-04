# Fission-AI/OpenSpec

- **Kind:** `tool-generated`. The `@fission-ai/openspec` npm package writes
  `openspec-*` skills into `.agents/skills/` on `openspec init` and
  `openspec update`. No prefix, no edits: the next update rewrites them (ADR 0004).
- **Version:** pinned here, `pin` in `sources.json` (2.3.0 since 2026-12-04,
  ADR 0007; 2.3.0 adds opt-in lifecycle actions and stops `openspec update`
  from touching global skills). Each consumer pins exactly that and runs `openspec update`;
  `check-sources.mjs --all` reports `tool drift`. Move to a new major version
  on purpose, with its release notes read first.
- **2.x notes:** skills only, no `/opsx-*` commands (`/openspec-propose` etc.,
  plus an `openspec` router skill). `openspec update` deletes the command
  files it generated, and adapter links to hand-kept commands have to go too.
  It may note that a custom profile (`~/.config/openspec`) lacks a core
  workflow; that is per machine (`openspec config profile`).
- **Fork:** intent-driven-dev/OpenSpec follows this repo; we install the
  Fission-AI package.
