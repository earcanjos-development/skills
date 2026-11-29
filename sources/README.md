# Sources: every upstream we take skills from

Our own skills live in `skills/`. Skills written by others are not copied
here. Each upstream gets a page in this folder and an entry in
`sources.json`, and projects install from the upstream directly. This repo
then records **what** we use from each source, **why**, **where it overlaps**
with another source, and **what we add on top**.

## Three ways a source reaches a project

| Kind | How it is installed | Where the version is pinned | Turn it on or off |
|---|---|---|---|
| `skills-cli` | `npx skills add <repo> --skill <name> --rename <prefix>-<name>` | the project's `skills-lock.json` (commit) | `skills add` / `skills remove` in that project |
| `claude-plugin` | `claude plugin install <name>@<marketplace>` | Claude Code's plugin cache, per machine | `claude plugin enable` / `disable`; this turns it on in every repo, so plugins carry only always-on skills |
| `tool-generated` | the tool writes its own skills (`openspec init` / `update`, `fallow` agent-install) | the tool's version in the project's `package.json` | the tool's own command; never rename or edit these files |

A tool-generated skill keeps the tool's name (no prefix): the tool rewrites the
file under that name on every update, so a renamed copy would come back as a
duplicate (ADR 0004).

## Prefixes

A project installs every `skills-cli` skill as `<prefix>-<upstream name>`, with
the prefix from `sources.json` copied into its `package.json`
`config.skillPrefixes` (ADR 0002). Two sources' same-named skills, or a skill
and a built-in command, then never collide.

## Is everything up to date?

```bash
node scripts/check-sources.mjs --all                 # every repo in consumers.json
node scripts/check-sources.mjs --used-by human-pr    # who pins this skill, and at what
node scripts/check-sources.mjs --lock <file>         # a local lock, e.g. an unmerged branch
```

It prints each source's latest commit and release tag, and for every lock: skills
whose folder changed upstream since the pin (it compares git trees, so a new
upstream commit that does not touch the skill is not reported), entries with no
pin, skills missing their prefix, and sources not listed here. Locks are read
from each repo's default branch on GitHub (`gh`, so private repos work). Exit 1
when anything is out of date.

## Which of our repos use what

`consumers.json` lists every repo of ours with a `skills-lock.json`. It is a
plain list on purpose: GitHub code search does not index our private repos. It never updates anything:
take an update in the project with `npx skills update -p -y`, review the diff,
commit.

## Pages

| Source | Page |
|---|---|
| earcanjos-development/skills (ours) | [earcanjos.md](./earcanjos.md) |
| mattpocock/skills | [mattpocock.md](./mattpocock.md) |
| unlearndev/skills | [unlearn.md](./unlearn.md) |
| EveryInc/compound-engineering-plugin | [compound-engineering.md](./compound-engineering.md) |
| intent-driven-dev/intent-driven-template | [intent-driven.md](./intent-driven.md) |
| Fission-AI/OpenSpec | [openspec.md](./openspec.md) |
| GoogleChrome/modern-web-guidance | [modern-web-guidance.md](./modern-web-guidance.md) |
| fallow-rs/fallow | [fallow.md](./fallow.md) |

Adding a source: an entry in `sources.json`, a page here, a row above, and the
prefix in each consuming project's `config.skillPrefixes`.
