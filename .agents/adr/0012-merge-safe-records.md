# Records one file per change, built by one collect step

Date: 2026-11-30. Decided by: operator ("is there a way to make this conflict in changelog stop happening ... I want the remaining done in that way! Both changelogs and handoffs ... extract this as a skill ... useful for other repos as well").

## Context

In substack-dumper every PR added a section at the top of `CHANGELOG.md`, and every handoff PR edited the "Current" block of `docs/handoffs/README.md`. Five PRs opened together (substack-dumper #122-#126) all conflicted after the first merge, and each conflict was resolved the same way: keep both. Repos that release already avoid this through `release-versioning`; repos that do not release, and every repo's handoff index, had no rule.

## Decision

1. A new always-on skill, `documentation/merge-safe-records`. No feature PR edits a shared record file: a changelog entry is a fragment (`changelog.d/<YYYY-MM-DD>-<slug>.md`), and a handoff's state is `status`, `status_note` and `moved_to` in its own frontmatter.
2. `collect` is the only writer of `CHANGELOG.md` and of the generated block of the handoff index, run in a PR of its own.
3. The skill ships its script (`scripts/records.mjs`, Node 18+ built-in modules, no dependencies) so that every repo runs the same code from its installed copy, not a copy of its own. Node, not Python: our JavaScript and TypeScript repos may have no Python, while every repo we have already needs Node (the `skills` CLI, and QA tools in the Python repos). One implementation, so there is no second copy to keep in step (operator: "compatible with our typescript and/or javascript repos, that might not have python installed").
4. Repos that release keep their changelog from `release-versioning`; the handoff half applies to them too.

## Consequences

- The changelog lags until `collect` runs; `changelog.d/` holds the newest entries and the index says so.
- This repo's own handoff index (read by `scripts/resume.mjs`, which uses `> **Status:` banners) is not moved yet; adopting the frontmatter status here is a follow-up.
