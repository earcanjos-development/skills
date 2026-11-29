# EveryInc/compound-engineering-plugin

- **Kind:** `claude-plugin` (`compound-engineering@compound-engineering-plugin`)
  on the operator's machine. Release tags: `compound-engineering-v<semver>`.
- **Why:** "continuous engineering" in our handoffs means these `ce-*` skills:
  `ce-plan`, `ce-work`, `ce-code-review`, `ce-compound` (learnings into
  `docs/solutions/`), `ce-handoff`, `ce-setup`, `ce-debug`.
- **In projects:** no skill files. A project adds
  `.compound-engineering/config.yaml` and, optionally, Compound Packs (rule
  folders CE loads during planning and review, such as substack-dumper's
  `compound-packs/shared-methods/`).
- **Overlaps:** `ce-code-review` with `/code-review` and mattpocock
  `code-review`; `ce-handoff` with the handoff rules in each project's
  `AGENTS.md` (those win).
- **Gap:** agents without Claude Code plugins (Codex, OpenCode, Cursor) do not
  get CE through this install. Check upstream for other agent installs before
  adding one.
