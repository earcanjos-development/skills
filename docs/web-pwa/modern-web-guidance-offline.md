## What it does

`modern-web-guidance-offline` extends the upstream `modern-web-guidance` skill (GoogleChrome/modern-web-guidance, installed as `mwg-modern-web-guidance`). When the upstream `npx` search or retrieve cannot run, it finds and reads guides from the `guides/` folder that ships inside the installed upstream skill.

## When to reach for it

The agent reaches for it when the upstream skill applies but its `npx` command fails, hangs or is not allowed (no network, a sandbox, an approval wall). It is opt-in. Install it next to the upstream skill:

install both as the README shows: `npm run skills:add -- GoogleChrome/modern-web-guidance --skill modern-web-guidance --rename mwg-modern-web-guidance -y`, then `npm run skills:add -- earcanjos-development/skills --skill modern-web-guidance-offline --rename earcanjos-modern-web-guidance-offline -y`.

## Common questions

**Why not keep the offline notes in the upstream copy?**

A reinstall overwrites any edit to an upstream skill (ADR 0004, extend never edit). viabilidade lost its offline notes, `index.json` and `validate.py` this way when it moved to the `mwg-` prefix. This skill holds the part that still matters (ADR 0005).

**Where did `index.json` and `validate.py` go?**

They are dropped. The guide files already map id to path (`guides/<topic>/<id>.md`), and checking the corpus is upstream's job: report broken guides there.

**Does a project need to commit `guides/`?**

No. If it does not commit them, the skill tells the agent to restore skills from the lock first.

## It's working if

- An agent with no network still cites guide ids that exist as files, and says the guides came from the local corpus at the pinned commit.
- The upstream skill folder stays identical to upstream after every install.
