# mattpocock/skills

- **Kinds:** `claude-plugin` (`mattpocock-skills@claude-plugins-official`) on the
  operator's machine; `skills-cli` with prefix `mattpocock` in projects.
- **Where the CLI lives:** the npm `skills` CLI is published from
  vercel-labs/skills; this repo only holds the skill files the CLI installs.
  File CLI bugs and advisories at vercel-labs/skills — our tar advisory was
  misfiled here and closed as misdirected (mattpocock/skills#1579); it is
  tracked at vercel-labs/skills#2947.
- **Why:** the model for this repo's layout and rules (ADR 0001).
- **We use:** the whole plugin on the operator's machine; in projects,
  `grill-me` (trading/mnq, still unprefixed and unpinned in its lock). Our
  handoffs call `grilling` for decision interviews.
- **Overlaps:** `tdd` with idd `test-driven-development`; `domain-modeling`
  with idd `glossary` and `architectural-decision-records`. A project installs
  one of each pair and says which in its `AGENTS.md`.
