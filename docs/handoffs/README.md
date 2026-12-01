# Handoff index: read this first

One entry point for every session in this repo. Handoffs use the `ce-handoff/v1`
frontmatter. Earlier planning for this repo lives in substack-dumper's
`docs/handoffs/` (clone-cleanup-1 sections 6-7, earcanjos-skills-1).

Convention (same as substack-dumper): a closed handoff is not deleted. It gets a
status banner under its frontmatter and a row below naming where its lasting
knowledge went; its body is never edited after that.

## Current (read first)

Run `node scripts/resume.mjs` for the live list.

`2026-12-01-skills-rollout-7-handoff.md` (2026-12-01): first deploys from the
dashboards, release 0.7.0, lock updates for deploy-on-release and
merge-safe-records, then mnq fallow and substack-dumper's trailer rule.

## Executed / closed (evidence only)

| Handoff | Status | Lasting knowledge in |
|---|---|---|
| `2026-11-30-skills-rollout-6-handoff.md` | SUPERSEDED 2026-12-01 by skills-rollout-7 | ADRs 0011, 0012; skills#23-#26; form-engine#3-#5; inquerito-casa#19, #20; viabilidade#14 |
| `2026-11-30-skills-rollout-5-handoff.md` | SUPERSEDED 2026-11-30 by skills-rollout-6 | ADRs 0009, 0010; skills#15-#22; inquerito-casa#14, #17, #18; form-engine#1, #2; viabilidade#12, #13 |
| `2026-11-30-skills-rollout-4-handoff.md` | SUPERSEDED 2026-11-30 by skills-rollout-5 | ADR 0008; skills#11-#13; viabilidade#10-#11; inquerito-casa#12; substack-dumper#106 |
| `2026-11-29-skills-rollout-3-handoff.md` | SUPERSEDED 2026-11-30 by skills-rollout-4 | ADR 0007; skills#8-#10; mnq#20; agents-compatibility#3 |
| `2026-11-29-skills-rollout-2-handoff.md` | SUPERSEDED 2026-11-29 by skills-rollout-3 | ADR 0007; mnq ADR 0095; kit v8 |
| `2026-11-29-skills-rollout-1-handoff.md` | SUPERSEDED 2026-11-29 by skills-rollout-2 | ADRs 0005, 0006; viabilidade#3, #8; inquerito-casa#5; agents-compatibility#2 |
| `2026-11-28-registry-duplicate-keys-1-handoff.md` | MOVED 2026-11-29: fixed in substack-dumper (`refactor/shared-methods-owned-here`) | ADR 0003, substack-dumper `CHANGELOG.md` 2026-11-29 |
| `2026-11-27-typescript-stacks-1-handoff.md` | SUPERSEDED 2026-11-29, never started | ADRs 0003, 0004; open items in the skills-rollout-1 handoff |
