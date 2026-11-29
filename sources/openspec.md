# Fission-AI/OpenSpec

- **Kind:** `tool-generated`. The `@fission-ai/openspec` npm package writes
  `openspec-*` skills into `.agents/skills/` on `openspec init` and
  `openspec update`. No prefix, no edits: the next update rewrites them (ADR 0004).
- **Version:** whatever the project pins in `package.json`. Move to a new major
  version on purpose, with its release notes read first: the generated skills
  and the `openspec/` layout can change.
- **Fork:** intent-driven-dev/OpenSpec follows this repo; we install the
  Fission-AI package.
