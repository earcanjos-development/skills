## What it does

`static-maps` is a pattern from an offline-first phone PWA. Use it when a field app must show a map with no API key and no backend - OSM raster tiles laid out client-side, offline tile memory via the Cache API, and share links instead of rendered images.

## When to reach for it

The agent reaches for it when the task matches the description above. It is opt-in: install it as the README shows (`npm run skills:add -- earcanjos-development/skills --skill static-maps --rename earcanjos-static-maps -y`).

## Common questions

**Is it tied to Vue or to one project?**

No project paths. Examples use Vue 3 and IndexedDB where the source app did; the rules hold for any framework.

**Is there a package for it?**

Yes: `@earcanjos/form-geo` (`/geo`, `/tile-cache`), from earcanjos-development/form-engine. The skill's **In code** section names the package; form-engine's `llms.txt` and package READMEs list the functions.

**Where does current web-platform guidance come from?**

From GoogleChrome's `modern-web-guidance`, installed unedited as `mwg-modern-web-guidance`. The skill's **Web platform guidance** section has the commands to install it with our offline add-on.

## It's working if

- The pitfalls the skill lists do not show up in review or in tests.
- The app imports from the package the **In code** section names instead of carrying its own copy.
