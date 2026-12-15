## What it does

`i18n-registry` is a pattern from an offline-first phone PWA. Use it when adding i18n to an app without vue-i18n - a single locale registry, one JSON per language, template filename suffixes derived from the registry, and a two-direction orphan guard test.

## When to reach for it

The agent reaches for it when the task matches the description above. It is opt-in: install it as the README shows (`npm run skills:add -- earcanjos-development/skills --skill i18n-registry --rename earcanjos-i18n-registry -y`).

## Common questions

**Is it tied to Vue or to one project?**

No project paths. Examples use Vue 3 and IndexedDB where the source app did; the rules hold for any framework.

**Is there a package for it?**

Yes: `@earcanjos/form-core/survey-files`, from earcanjos-development/form-engine. The skill's **In code** section names the package; form-engine's `llms.txt` and package READMEs list the functions.

**Where does current web-platform guidance come from?**

From GoogleChrome's `modern-web-guidance`, installed unedited as `mwg-modern-web-guidance`. The skill's **Web platform guidance** section has the commands to install it with our offline add-on.

## It's working if

- The pitfalls the skill lists do not show up in review or in tests.
- The app imports from the package the **In code** section names instead of carrying its own copy.
