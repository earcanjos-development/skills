# web-pwa skills reference form-engine and modern-web-guidance, never copy them

Date: 2026-11-30. Decided by: operator ("link skills to packages"; then "in
each skill, name only the package and subpath ... point to form-engine's
llms.txt and package READMEs"; and "modern-web-guidance reference in our
skill, so that when I install our skills there are commands to pull the
referenced skills").

## Context

The web-pwa skills were written from inquerito-casa's code (ADR 0004). That
code now lives in earcanjos-development/form-engine and is published as
`@earcanjos/form-*` (one subpath per module), with its API listed in
form-engine's `llms.txt` and each package's README. The skills named only
one package function, so an agent in a new app would write the code again.

A first draft listed every function and limit in the skills. That is a
second copy of form-engine's API: it goes stale on every rename.

Current web-platform guidance comes from GoogleChrome/modern-web-guidance,
installed unedited as `mwg-modern-web-guidance` (ADR 0005). Only viabilidade
had it, and nothing in the web-pwa skills said to use it.

## Decision

1. Each web-pwa skill gets an **In code** section naming only the package
   and subpath (for example `@earcanjos/form-media/images`) and pointing at
   form-engine's `llms.txt` and package READMEs for the functions. The skill
   says why; the package is the code and documents itself. A subpath rename
   is a breaking release of form-engine, so it is rare and visible.
2. Parts that depend on an app's router, store, brand files or message files
   stay in the app, and the section says so. `crdt-file-handoff` has no
   package yet; a second app that needs it extracts it into form-engine first.
3. Each web-pwa skill gets a **Web platform guidance** section: check current
   guidance with `mwg-modern-web-guidance` for the browser APIs it uses, and
   the two install commands (upstream unedited, plus our offline add-on).
   `modern-web-guidance-offline` gets the same commands. Upstream is
   referenced and installed, never copied or edited.
4. form-engine installs the web-pwa skills its packages implement, and
   inquerito-casa and form-engine install the modern-web-guidance pair.

## Consequences

- An install of any web-pwa skill tells the agent how to pull the upstream
  guidance into the same lock.
- A form-engine release that renames a subpath names the matching skill in
  its PR; function renames need no change here.
