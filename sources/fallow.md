# fallow-rs/fallow

- **Kind:** `tool-generated`. The `fallow` CLI installs its `fallow` and
  `fallow-setup` skills; the file names the fallow version that wrote it.
  Refresh by updating fallow and rerunning its agent install.
- **Why:** dead code, duplicates and health checks for TypeScript repos
  (viabilidade). A candidate clone detector for TypeScript next to jscpd.
- **Pinned here:** `pin` in `sources.json` (3.53.0, ADR 0008; moved from 3.52.0 on 2026-12-04 after the MCP schema check: `symbol_impact` still the one non-portable tool). Consumers pin
  that exact version and list a `fallow` entry in `consumers.json`. Our layer
  on top (version, AGENTS.md base) is `engineering/fallow-baseline`.
