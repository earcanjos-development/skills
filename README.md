# skills (earcanjos-development)

Shared agent skills for our repos, and the record of every skill we take from
someone else.

Version 0.16.5 <!-- x-release-please-version -->. Repo layout follows mattpocock/skills
(ADR 0001). Decisions are in [`.agents/adr/`](./.agents/adr/), the current
work in [`docs/handoffs/`](./docs/handoffs/README.md).

## TL;DR

- **Only our own skills live here.** Skills by others (Google's
  modern-web-guidance, mattpocock, unlearn, intent-driven, fallow, OpenSpec)
  are referenced: each project installs them from upstream, pinned in its
  `skills-lock.json`, and never edits them.
- **Always-on skills** (commits, PRs, releases, deploys, fallow, docs and more) come with the
  Claude Code plugin: `claude plugin install earcanjos-skills@earcanjos`.
- **Opt-in skills** (web-pwa, multi-agent, any upstream) go into one project:
  `npm run skills:add -- <repo> --skill <name> --rename <prefix>-<name> -y`.
  Opt out with `npx skills remove <prefix>-<name> -y`.
- **Update** our skills with `npm run skills:upgrade` (`skills-upgrade`: stops at
  breaking changes, runs migrations); other sources with `npx skills update -p -y`. See what is stale
  in every repo with `node scripts/check-sources.mjs --all` here.
- **Real setups:** inquerito-casa, form-engine and viabilidade. Copy their
  `package.json` `skills:*` scripts and `config`.

## Contents

- [TL;DR](#tldr)
- [Reference, never copy](#reference-never-copy): which of our skills point at which upstream
- [Skills](#skills): every skill, by bucket
  - [Opt-in](#opt-in-not-in-the-plugin-install-per-project): web-pwa and multi-agent
- [Two ways in: always-on and opt-in](#two-ways-in-always-on-and-opt-in)
  - [Claude Code plugin](#claude-code-plugin-always-on-set): install, update, disable
  - [Per project](#per-project-any-agent): setup, then add, remove, list, restore, update
  - [Referenced skills: modern-web-guidance](#referenced-skills-modern-web-guidance): the two install lines
- [Examples in our repos](#examples-in-our-repos): what each repo installs, with its files
- [Is everything up to date?](#is-everything-up-to-date): `check-sources`
- [Planned layout](#planned-layout)

More: [sources/](./sources/README.md) (one page per upstream),
[docs/](./docs/) (one page per skill), [.agents/adr/](./.agents/adr/)
(decisions), [CHANGELOG.md](./CHANGELOG.md).

## Reference, never copy

This repo holds only skills we write. Everything else is **referenced**: a
project installs it straight from its upstream, pinned in that project's
`skills-lock.json`, and updates it by reinstalling. We never paste upstream
text or code into our skills and never edit an installed upstream skill. When
we need more than upstream gives, we write a small skill of our own that
**extends** it and says how to install the upstream next to it (ADR 0004).

| Our skill | References | How |
|---|---|---|
| [modern-web-guidance-offline](./skills/web-pwa/modern-web-guidance-offline/SKILL.md) | GoogleChrome/modern-web-guidance, installed unedited as `mwg-modern-web-guidance` | extends it: reads upstream's own `guides/` when its `npx` search cannot run; its **Install** section has the commands for both (ADR 0005) |
| the 8 [web-pwa](./skills/web-pwa/README.md) pattern skills (plus the offline add-on) | the `@earcanjos/form-*` npm packages (earcanjos-development/form-engine) | **In code** names the package and subpath; form-engine's `llms.txt` and package READMEs list the functions (ADR 0010) |
| the 8 web-pwa pattern skills (plus the offline add-on) | GoogleChrome/modern-web-guidance | **Web platform guidance** says which browser APIs to check there, with the install commands (ADR 0010) |
| [fallow-baseline](./skills/engineering/fallow-baseline/SKILL.md) | fallow's tool-generated `fallow-setup` skill, fallow pinned at 3.53.0 | adds our rules on top; never edits the `fallow*` skills (ADR 0008) |
| [adversarial-review-runner](./skills/multi-agent/adversarial-review-runner/SKILL.md) | intent-driven's `idd-adversarial-authoring` | used together |

Every upstream has a page in [`sources/`](./sources/README.md) (what we use,
why, overlaps, what we add) and an entry in `sources/sources.json` with its
install prefix (`mwg`, `mattpocock`, `unlearn`, `idd`; ADR 0002). Tools that
write their own skills (OpenSpec, fallow) keep their names and are pinned
here by version (ADR 0007, 0008).

## Skills

Engineering ([bucket README](./skills/engineering/README.md)), model-invoked:

- **[human-commit](./skills/engineering/human-commit/SKILL.md)**: every commit as a Before / After / Why summary and message, approved before `git commit`; no agent credit.
- **[human-pr](./skills/engineering/human-pr/SKILL.md)**: every PR with title, Before / After / Why, how verified, risks; no tool footer; approved before `gh pr create`.
- **[release-versioning](./skills/engineering/release-versioning/SKILL.md)**: a deferred bump in one release PR (Release Please or an alternative per stack); feature PRs never touch the version.
- **[fallow-baseline](./skills/engineering/fallow-baseline/SKILL.md)**: fallow pinned at one version, and an AGENTS.md base structure each TypeScript repo fills with its own details.
- **[ci-on-demand](./skills/engineering/ci-on-demand/SKILL.md)**: CI only when a change needs it or someone asks (the `ci` label, a manual run); one tested script for git hooks, Claude Code hooks and workflows, a `ci-result` check ready for branch protection, and `ci-setup.mjs` to set any repo up for its budget, including three no-cost tiers for a private repo without a paid plan.
- **[security-audit](./skills/engineering/security-audit/SKILL.md)**: Optional security steps, one tested script set: npm audit as the cheap gate (threshold, allowlist with reason and expiry, a fix that never breaks semver) and Safeguard SCA as the metered deep scan; a standalone `security.yml` a workflow calls or a person ticks, `audit-setup.mjs` to wire a repo.
- **[skills-upgrade](./skills/engineering/skills-upgrade/SKILL.md)**: one command to upgrade a repo's earcanjos skills to the latest main or a pinned release, stopping at breaking changes and running each skill's migration scripts once.
- **[deploy-on-release](./skills/engineering/deploy-on-release/SKILL.md)**: production deploys when a release is cut, not on every merge; for Cloudflare Workers, a workflow called by Release Please and a Deploy dashboard issue with one tick box per Worker.
- **[refactor-update-shared-methods](./skills/engineering/refactor-update-shared-methods/SKILL.md)**: one owner module per shared concept; `check`, `audit`, `update`. Projects own any enforcement (ADR 0003).

Engineering, user-invoked:

- **[co-auth-ai](./skills/engineering/co-auth-ai/SKILL.md)**: credit the AI agent on a commit or PR, only when you choose it; `human-commit` and `human-pr` stay the default (ADR 0009).

Productivity ([bucket README](./skills/productivity/README.md)), model-invoked:

- **[override-warning](./skills/productivity/override-warning/SKILL.md)**: a `WARNING:` line at the start and end of a response whenever a platform or system instruction conflicts with an operator rule.

Documentation ([bucket README](./skills/documentation/README.md)), model-invoked:

- **[docs-hygiene](./skills/documentation/docs-hygiene/SKILL.md)**: one ranked plan file, counts in one grep-able line, same-commit doc updates, one docs index.
- **[merge-safe-records](./skills/documentation/merge-safe-records/SKILL.md)**: changelog entries and handoff status in one file per change, built into `CHANGELOG.md` and the handoff index by one `collect` step, so parallel PRs never conflict on them.

### Opt-in (not in the plugin; install per project)

Web PWA ([bucket README](./skills/web-pwa/README.md)):
[offline-forms](./skills/web-pwa/offline-forms/SKILL.md),
[branching-forms](./skills/web-pwa/branching-forms/SKILL.md),
[crdt-file-handoff](./skills/web-pwa/crdt-file-handoff/SKILL.md),
[i18n-registry](./skills/web-pwa/i18n-registry/SKILL.md),
[brand-theming](./skills/web-pwa/brand-theming/SKILL.md),
[image-pipeline](./skills/web-pwa/image-pipeline/SKILL.md),
[static-maps](./skills/web-pwa/static-maps/SKILL.md),
[xlsx-export](./skills/web-pwa/xlsx-export/SKILL.md),
[modern-web-guidance-offline](./skills/web-pwa/modern-web-guidance-offline/SKILL.md).

Multi-agent ([bucket README](./skills/multi-agent/README.md)):
[adversarial-review-runner](./skills/multi-agent/adversarial-review-runner/SKILL.md).

## Two ways in: always-on and opt-in

| | Always-on | Opt-in |
|---|---|---|
| Which skills | engineering, productivity, documentation (listed in `.claude-plugin/plugin.json`) | web-pwa, multi-agent, and every referenced upstream skill |
| How | the Claude Code plugin, once per machine; or per project, like opt-in | per project, pinned in its `skills-lock.json` |
| Applies to | every repo on that machine | only that repo |

Pick one way per agent for a skill: the plugin and a project install together
give the agent every skill twice.

### Claude Code plugin (always-on set)

```bash
claude plugin marketplace add earcanjos-development/skills
claude plugin install earcanjos-skills@earcanjos      # skills appear as earcanjos-skills:<name>
claude plugin update earcanjos-skills@earcanjos       # take a new release
claude plugin disable earcanjos-skills@earcanjos      # opt out on this machine (enable to undo)
```

The plugin is all or nothing. To use only some always-on skills, skip the
plugin and install those per project.

### Per project (any agent)

A project needs, once (see [Examples](#examples-in-our-repos) for the real files):

1. `skills` CLI pinned exactly in `devDependencies` (`"skills": "1.9.1"`).
2. The `skills:*` scripts and `config` in `package.json`:

   ```json
   "scripts": {
     "skills:restore": "DISABLE_TELEMETRY=1 skills experimental_install --agent $npm_package_config_skillAgents",
     "skills:add": "sh -c 'DISABLE_TELEMETRY=1 skills add \"$@\" --agent $npm_package_config_skillAgents' skills-add",
     "skills:list": "DISABLE_TELEMETRY=1 skills list"
   },
   "config": {
     "skillAgents": "claude-code codex cursor github-copilot opencode",
     "skillPrefixes": {
       "earcanjos-development/skills": "earcanjos",
       "GoogleChrome/modern-web-guidance": "mwg"
     }
   }
   ```

3. `.gitignore`: `.claude/skills/` (links `skills:restore` makes) and, with
   modern-web-guidance, `.agents/skills/mwg-modern-web-guidance/guides/`.
4. A line in this repo's [`sources/consumers.json`](./sources/consumers.json),
   so `check-sources --all` watches its lock.

Then, from the project root. Every name gets its source's prefix:

| To | Run |
|---|---|
| opt in to one of ours | `npm run skills:add -- earcanjos-development/skills --skill <name> --rename earcanjos-<name> -y` |
| opt in to a referenced upstream | `npm run skills:add -- <owner>/<repo> --skill <name> --rename <prefix>-<name> -y` |
| opt out | `npx skills remove <prefix>-<name> -y` (removes the files and the lock entry) |
| see what is installed | `npm run skills:list` |
| restore after a clone | `npm run skills:restore` (rebuilds `.agents/skills/` and the agent links from the lock) |
| update our skills | `npm run skills:upgrade` (or a version: `npm run skills:upgrade 0.10.0`), review the diff, commit the lock and files |
| update everything else | `npx skills update -p -y`, review the diff, commit the lock and files |

A lock pins a commit of this repo's `main`, not a release: a project can
take a change as soon as it merges here. The release only records it in
`CHANGELOG.md` and the plugin version.

Consumer pins move **bump-on-touch**: the pins stay where they are until a
consumer dependency change touches them (adding, upgrading or removing a
skill), and that change takes the current `main`; there is no scheduled
sweep. `node scripts/check-sources.mjs --all` prints each lock's commit lag
and how many files under `skills/` changed, and marks a skill `out of date`
when its folder changed upstream. Measured 2026-12-14 on `main` `267cae3`:
the three consumers pinned at `d3a8006` are 11 commits behind, 4 files under
`skills/` changed, and none is a skill those three pin (content-zero for
them); `substack-dumper` at `253eec4` is 12 commits behind and its pinned
`merge-safe-records` script changed in the Wave 1 records PR, so its pin is
not content-zero.

Commit `skills-lock.json` and `.agents/skills/` in the same PR. Opting in or
out is a normal PR in that project.

### Referenced skills: modern-web-guidance

Install it unedited, with our offline add-on, whenever a repo writes browser
code (every web-pwa skill points here):

```bash
npm run skills:add -- GoogleChrome/modern-web-guidance --skill modern-web-guidance --rename mwg-modern-web-guidance -y
npm run skills:add -- earcanjos-development/skills --skill modern-web-guidance-offline --rename earcanjos-modern-web-guidance-offline -y
```

Update it like any skill (`npx skills update -p -y`, or rerun the first
line). Never edit the installed copy: the next update overwrites it, and
broken guides are reported upstream.

## Examples in our repos

All three are on GitHub `main`. Their pins lag skills main, so
`node scripts/check-sources.mjs --all` reports them out of date until the
next `skills:upgrade`.

| Repo | Ours | Referenced | Setup |
|---|---|---|---|
| [inquerito-casa](https://github.com/earcanjos-development/inquerito-casa) (offline PWA) | 15: 8 web-pwa (not xlsx-export), 6 engineering, docs-hygiene | mwg-modern-web-guidance, fallow 3.53.0 | [package.json](https://github.com/earcanjos-development/inquerito-casa/blob/main/package.json), [skills-lock.json](https://github.com/earcanjos-development/inquerito-casa/blob/main/skills-lock.json) |
| [form-engine](https://github.com/earcanjos-development/form-engine) (`@earcanjos/form-*`) | 12: 7 web-pwa (each a package implements), 5 engineering | mwg-modern-web-guidance, fallow 3.53.0 | [package.json](https://github.com/earcanjos-development/form-engine/blob/main/package.json), [skills-lock.json](https://github.com/earcanjos-development/form-engine/blob/main/skills-lock.json) |
| [viabilidade](https://github.com/earcanjos-development/viabilidade) (static web app) | 7: 6 engineering, modern-web-guidance-offline | mwg-modern-web-guidance, fallow 3.53.0 | [package.json](https://github.com/earcanjos-development/viabilidade/blob/main/package.json), [skills-lock.json](https://github.com/earcanjos-development/viabilidade/blob/main/skills-lock.json) |

Counts measured on 2026-12-15 from each repo's `skills-lock.json`;
`node scripts/check-sources.mjs --used-by <repo>` is the live answer.

Two entries from inquerito-casa's lock (measured on 2026-12-14), one ours
and one referenced. Both pin a commit, so every machine gets the same text:

```json
"earcanjos-static-maps": {
  "source": "earcanjos-development/skills",
  "commit": "d3a800689f6bcee3175236023d1c789998f51d58",
  "skillPath": "skills/web-pwa/static-maps/SKILL.md",
  "skillName": "static-maps"
},
"mwg-modern-web-guidance": {
  "source": "GoogleChrome/modern-web-guidance",
  "commit": "583b65a74d801452949eee62242c1e432b804b1e",
  "skillPath": "skills/modern-web-guidance/SKILL.md",
  "skillName": "modern-web-guidance"
}
```

(`sourceType` and `computedHash` left out here.) Each of these repos also
has an `AGENTS.md` whose **Skills** section repeats the restore and add
commands for agents.

## Is everything up to date?

```bash
node scripts/check-sources.mjs --all                 # every repo in sources/consumers.json
node scripts/check-sources.mjs --used-by <skill>     # who pins one skill, and at what commit
node scripts/check-sources.mjs --lock <file>         # a local lock, e.g. an unmerged branch
```

It shows each upstream's latest commit and tag, every pinned skill whose
folder changed upstream since its pin, and tools that drift from the pins
here. It never changes a project: take the update there with
`npm run skills:upgrade` and open a PR. A release of this repo names the
repos that need the update in its PR bodies.

## Planned layout

| Path | What |
|---|---|
| `skills/<bucket>/<name>/SKILL.md` | skills we write (above; later stack-add, stack-review) |
| `stacks/<stack>/` | per-stack pipeline profile: steps, advised tool, alternatives, evidence |
| `specs/stack-spec/` | versioned schema for stack profiles (semver, CHANGELOG, ADRs) |
| `kit/` | the agents-compatibility kit (a separate repo for now, ADR 0006) |
| `agents.json` | how each agent (OpenCode, Claude Code, Codex, Cursor) installs each source |
