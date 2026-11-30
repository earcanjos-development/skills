## What it does

`brand-theming` is a pattern from an offline-first phone PWA. Use it when an app must be re-skinned per company from one JSON file - generated CSS tokens, zero colour literals in hand-written CSS, and a WCAG AA contrast audit that fails the build instead of the user.

## When to reach for it

The agent reaches for it when the task matches the description above. It is opt-in: install it in a repo with `npx skills add earcanjos-development/skills --skill brand-theming --rename earcanjos-brand-theming`.

## Common questions

**Is it tied to Vue or to one project?**

No project paths. Examples use Vue 3 and IndexedDB where the source app did; the rules hold for any framework.

**Is there a package for it?**

Yes: `@earcanjos/form-core/contrast`, from earcanjos-development/form-engine. The skill's **In code** section lists the functions to import.

## It's working if

- The pitfalls the skill lists do not show up in review or in tests.
- The app imports the functions the **In code** section names instead of carrying its own copy.
