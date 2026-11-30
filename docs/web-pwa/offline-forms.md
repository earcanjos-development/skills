## What it does

`offline-forms` is a pattern from an offline-first phone PWA. Use it when building forms that must survive offline, private windows and hardened browsers - unanswered-vs-empty semantics, storage health probes, dirty guards and silent-data-loss traps in IndexedDB apps.

## When to reach for it

The agent reaches for it when the task matches the description above. It is opt-in: install it in a repo with `npx skills add earcanjos-development/skills --skill offline-forms --rename earcanjos-offline-forms`.

## Common questions

**Is it tied to Vue or to one project?**

No project paths. Examples use Vue 3 and IndexedDB where the source app did; the rules hold for any framework.

**Is there a package for it?**

Yes: `@earcanjos/form-core/answers` and `@earcanjos/form-types`, from earcanjos-development/form-engine. The skill's **In code** section lists the functions to import.

## It's working if

- The pitfalls the skill lists do not show up in review or in tests.
- The app imports the functions the **In code** section names instead of carrying its own copy.
