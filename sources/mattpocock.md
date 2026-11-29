# mattpocock/skills

- **Kinds:** `claude-plugin` (`mattpocock-skills@claude-plugins-official`) on the
  operator's machine; `skills-cli` with prefix `mattpocock` in projects.
- **Why:** the model for this repo's layout and rules (ADR 0001).
- **We use:** the whole plugin on the operator's machine; in projects,
  `grill-me` (trading/mnq, still unprefixed and unpinned in its lock). Our
  handoffs call `grilling` for decision interviews.
- **Overlaps:** `tdd` with idd `test-driven-development`; `domain-modeling`
  with idd `glossary` and `architectural-decision-records`. A project installs
  one of each pair and says which in its `AGENTS.md`.
