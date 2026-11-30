# web-pwa skills point at the form-engine packages

Date: 2026-11-30. Decided by: operator ("link skills to packages", the
recommended option), with the details below chosen by the agent.

## Context

The web-pwa skills were written from inquerito-casa's code (ADR 0004). Since
then that code moved into earcanjos-development/form-engine and is published
as `@earcanjos/form-*` 0.1.1 (framework-free, one subpath per module). The
skills described the patterns but named only one package function, so an
agent following them in a new app would write the code again.

## Decision

1. Each web-pwa skill gets an **In code** section, last, naming the package
   subpath and the functions that implement it. The skill keeps the why; the
   package is the code.
2. Parts that depend on an app's router, store or message files (storage
   probe, leave guards, the locale registry, the CRDT handoff) stay in the
   app, and the section says so. `crdt-file-handoff` has no package yet; a
   second app that needs it extracts it into form-engine first.
3. form-engine installs the skills its packages implement, so an agent
   changing a package reads the rules that shaped it.

## Consequences

- When a function in the list is renamed or removed, the matching skill
  changes in a PR here, and the form-engine PR names it.
- inquerito-casa and form-engine refresh their locks after the release.
