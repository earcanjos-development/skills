## What it does

`skills-upgrade` gives a repo one command to upgrade its earcanjos skills: `npm run skills:upgrade`. It reads the skills repo's history first, stops when a skill the repo uses has a breaking change, and takes the change only when you name the target (`main` or a version). After installing, it runs each new migration script the skills ship, once.

## When to reach for it

When updating a repo's skills, when a skills release has breaking changes, or when writing a breaking change to a skill in the skills repo (it must ship a migration).

## Common questions

**Latest main or a release?**

`npm run skills:upgrade` follows `main`, or the latest release once the repo is pinned. `npm run skills:upgrade 0.10.0` pins the repo to that release, and `skills update` then keeps the pin; `check-sources` then compares the repo with the latest release, not `main`. `npm run skills:upgrade main` moves a pinned repo back to `main`.

**Why no `-y`?**

Naming the target is the confirmation. A plain run never takes a breaking change silently, and an agent shows you the command instead of answering a prompt.

**What is a migration?**

A script a skill ships in `migrations/` that makes the edit a breaking change needs in each repo: rename a config key, move a file, change a workflow. It is safe to run twice and comes with a test. The repo records each one that ran as its own file under `.agents/skills-migrations/`, so parallel upgrade PRs never conflict.

**Do we publish the skills to npm?**

No. The skills CLI reads GitHub directly, and release tags give the versions.

## It's working if

- `npm run skills:upgrade check` shows the plan and changes nothing.
- A breaking change stops a plain upgrade with the command to take it.
- Each migration runs once and is recorded.
