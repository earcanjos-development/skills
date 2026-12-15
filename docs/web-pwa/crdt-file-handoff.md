## What it does

`crdt-file-handoff` is a pattern from an offline-first phone PWA. Use it when two offline devices must converge on the same data with no server - Yjs CRDT state exported as a versioned file, confirmed import, and the idempotency guarantees that make it safe.

## When to reach for it

The agent reaches for it when the task matches the description above. It is opt-in: install it as the README shows (`npm run skills:add -- earcanjos-development/skills --skill crdt-file-handoff --rename earcanjos-crdt-file-handoff -y`).

## Common questions

**Is it tied to Vue or to one project?**

No project paths. Examples use Vue 3 and IndexedDB where the source app did; the rules hold for any framework.

**Is there a package for it?**

Not yet. The code lives in the app; a second app that needs it extracts it into form-engine first.

**Where does current web-platform guidance come from?**

From GoogleChrome's `modern-web-guidance`, installed unedited as `mwg-modern-web-guidance`. The skill's **Web platform guidance** section has the commands to install it with our offline add-on.

## It's working if

- The pitfalls the skill lists do not show up in review or in tests.
- Nobody copies the handoff code into a second app; it moves to form-engine instead.
