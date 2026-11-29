# unlearndev/skills

- **Kind:** `skills-cli`, prefix `unlearn`.
- **Why:** review and cleanup checklists (`cruft-hunt`, `leftovers`,
  `code-review`, `preflight`, ship gate, triage and more).
- **We use:** all 17 in substack-dumper, on trial until its agent-usage review
  (`agent_usage.py --record` on or after 2026-12-02); then keep only those used.
- **Overlaps:** `unlearn-code-review` with Claude Code's built-in `/code-review`
  and mattpocock's `code-review`; the prefix keeps them apart.
- **Used by our skills:** `refactor-update-shared-methods` `audit` runs
  `unlearn-cruft-hunt` (Twins) and `unlearn-leftovers` (Duplicate helpers) when
  installed.
