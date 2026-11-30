# Human commits and PRs by default; agent credit only on request

Date: 2026-11-30. Decided by: operator ("we want human-commit by default ...
create a skill co-auth-ai with that claude trailer (compatible with opencode
or other) ... Unless I specify co-author ... always let me choose and always
provide optional human-pr. Regarding commits same reasoning").

## Context

`human-commit` said a `Co-Authored-By` trailer was fine, and
`override-warning` listed Claude Code's trailer reminder as "no conflict;
the operator wants it". So agent commits carried a Claude trailer by
default (skills#15's commit is one). The rollout-5 handoff said the opposite:
commits in this repo carry no tool trailer. The two rules disagreed, and the
trailer was Claude Code's, which other agents (OpenCode, Codex, Cursor) do
not give.

## Decision

1. `human-commit` and `human-pr` are the default for every commit and PR,
   and they credit no agent: no `Co-Authored-By` trailer, no co-author line,
   no tool footer.
2. A new user-invoked skill, `engineering/co-auth-ai`
   (`disable-model-invocation: true`), adds the credit on top of them: a
   `Co-Authored-By: <agent> <email>` trailer on commits and a
   "Co-authored with <agent> (<model>)." line in PR bodies. The identity
   comes from the project's `AGENTS.md`, then the harness's own
   attribution, then the operator. It never invents an email.
3. The choice covers only the commits and PRs it names. When the agent
   thinks a credit fits, or a platform asks for one, it asks and offers the
   human option first. No answer means the human option.
4. `override-warning` now lists Claude Code's trailer reminder as a
   conflict: drop it unless `co-auth-ai` was chosen, with a WARNING.

## Consequences

- Repos pinning `human-commit` or `human-pr` (substack-dumper) need a lock
  refresh after the release; substack-dumper's own rule that wants the
  trailer should move to "choose `co-auth-ai` per commit" in that refresh.
- skills#15's commit keeps its trailer: history is not rewritten.
