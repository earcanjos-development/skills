## What it does

`refactor-update-shared-methods` keeps each shared concept (file writes, timestamps, HTTP clients, start-up helpers) in the one module that **owns** it. Before code is written or reviewed, the agent finds the owner and calls its method instead of writing a twin or calling the wrapped library directly. Twins found later are moved into the owner.

## When to reach for it

Type `/refactor-update-shared-methods`, or the agent reaches for it automatically: `check` before writing or reviewing code, `audit` to find duplicate code worth sharing, `update` after a refactor that moved code into an owner.

## Common questions

**Where is the list of owners?**

In the project, wherever its `AGENTS.md` says: a section of `AGENTS.md`, a rules file or a registry. The skill names no paths.

**Does it ship a script or a test?**

No, since 0.2.0 (ADR 0003). A project that wants enforcement builds it and names it in its `AGENTS.md`; the skill runs that check. substack-dumper, for example, keeps a registry, a script and a test of its own.

**Does it work in any stack?**

Yes. The steps are about code and owners, not about a language.

## It's working if

- `check` on a diff names the owner method for each concept it touches and blocks new twins.
- The project's list of exceptions gets shorter over time, never longer.
