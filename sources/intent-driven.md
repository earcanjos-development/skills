# intent-driven-dev/intent-driven-template

Home: https://intent-driven.dev/knowledge/openspec/. Template repo for
spec-first work with OpenSpec: skills, two sub-agents
(`adversarial-author`, `adversarial-reviewer`) and adapters for each agent.

- **Kind:** `skills-cli`, prefix `idd`. Its `openspec-*` skills are OpenSpec's
  own output, so we take those from the OpenSpec tool instead
  ([openspec.md](./openspec.md)).
- **We use (trading/mnq, through the agents-compatibility kit):**
  `acceptance-test-authoring`, `adversarial-authoring`,
  `architectural-decision-records`, `c4-diagrams`, `gherkin-authoring`,
  `glossary`, `openspec-git-discipline`, `openspec-bulk-apply-change` (not
  OpenSpec output: OpenSpec 2 has no bulk apply), `spec-as-source`,
  `test-driven-development`.
- **Schema:** `openspec/schemas/intent-driven`, pinned here at `v2.0.0`
  (`schemas` in `sources.json`, ADR 0007). Consumers keep it whole and
  unedited; `check-sources.mjs --all` reports `schema drift`.
- **History:** the kit copied these by hand on 2026-11-20 and they drifted:
  upstream later added completion gates to `adversarial-authoring`, made
  `glossary` opt-in and changed the `tasks.md` zone rule in `spec-as-source`.
  Installing through the lock fixes that.
- **What we add:** `adversarial-review-runner` (our `multi-agent/` bucket)
  runs the reviewer in a different model family through the kit's protected
  runner. Use it with `idd-adversarial-authoring`; never edit the upstream
  skill.
- **Overlaps:** see [mattpocock.md](./mattpocock.md); its `grill-me` is a copy of
  mattpocock's.
