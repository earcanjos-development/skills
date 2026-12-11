# AGENTS.md

Rules for working on this repo. The layout and most rules follow
mattpocock/skills, a repo that already works in practice (ADR 0001). The
goal is no exceptions: when a rule does not fit, change the rule in an ADR,
do not carve out a special case.

## Session start

Before any work, run `node scripts/resume.mjs`. It lists the open handoffs (with a
one-line summary each), handoffs missing from the index, the closed ones, open
PRs and the last merges. If the operator names no handoff, show that list in
short: which handoffs are open, which look done and should be closed, and the
last things done. Then ask what to work on.

Handoffs live in `docs/handoffs/` and follow `merge-safe-records`: a
handoff's state is `status: "open"` or `"closed"` in its own frontmatter. A
handoff PR adds the new handoff with `status: "open"` and closes the previous
one with `npm run records -- close <file> --note "..." --moved-to "..."`. It
never edits `docs/handoffs/README.md`: `npm run records -- collect --write`,
in a PR of its own, rebuilds the index from the frontmatter. A closed handoff
is never deleted and its body is not edited. `npm run records -- check` must
print 0 problem(s), and every PR, release PRs included, passes
`npm run records -- check --base origin/main`. `records.json` sets
`"changelog": null`: the release tool writes `CHANGELOG.md`.

## Layout

Skills live in bucket folders under `skills/` (ADR 0004):

- always-on, shipped in the plugin:
  - `engineering/`: daily code work
  - `productivity/`: daily non-code agent workflow
  - `documentation/`: keeping docs true
- opt-in, installed per project through its `skills-lock.json`, never in
  the plugin:
  - `web-pwa/`: offline-first web app patterns
  - `multi-agent/`: several agents or model families (needs the kit)
- `misc/`: kept around but rarely used, not promoted
- `in-progress/`: beta, public on purpose, not shipped in the plugin
- `deprecated/`: no longer used

Create a bucket folder (with its `README.md`) only when its first skill
arrives. A topic bucket needs at least two skills that only some repos use.

Skills written by others are never copied into `skills/`. Each upstream has
a page in `sources/` and an entry in `sources/sources.json`. We extend an
upstream skill with a skill of our own, never by editing it. Tool-generated
skills (OpenSpec, fallow) belong to their tool (ADR 0004).

Before code, orient in the knowledge store:

- `docs/solutions/` — documented solutions to past problems (bugs, best practices, workflow patterns), organized by category with YAML frontmatter (module, tags, problem_type)
- `CONCEPTS.md` — shared domain vocabulary (entities, named processes, status concepts) — relevant when orienting to the codebase or discussing domain concepts
- `llms.txt` — the same map for any LLM, in the family format (form-engine set it, ADR 0010)

## Promoted skills (always-on and opt-in buckets)

Every promoted skill has all of these, in the same change (item 3 for
always-on buckets only):

1. an entry in the top-level `README.md`, with the name linked to its `SKILL.md`;
2. an entry in its bucket `README.md`, with the name linked to its `SKILL.md`
   and a one-line description, grouped under **User-invoked** or
   **Model-invoked**;
3. an entry in the `skills` array of `.claude-plugin/plugin.json`;
4. a docs page at `docs/<bucket>/<skill-name>.md` with these four sections:
   **What it does**, **When to reach for it**, **Common questions**,
   **It's working if**. No H1, no install commands (the README holds them).

Skills in `misc/`, `in-progress/` and `deprecated/` appear in none of these.

## Invocation

A skill is either model-invoked (the agent may reach for it; the default) or
user-invoked (`disable-model-invocation: true` in the frontmatter, reachable
only when the human types it). The bucket README states which.

## Agent compatibility (ADR 0014)

Our repos are worked on by Claude Code, opencode, Codex, Cursor and people.
Before a skill or a script ships:

- The `SKILL.md` works from `name`, `description` and its body. No step
  needs one agent's feature to work.
- A rule we rely on is enforced by a tested script run from a git hook or a
  GitHub workflow. An agent hook is an extra, never the only layer.
- Files for one agent (`.claude/settings.json`, `$CLAUDE_PROJECT_DIR`,
  opencode config) are templates named as that agent's extra, next to the
  neutral way to get the same result.
- A tool that ships an MCP server: run
  `node scripts/check-mcp-schemas.mjs --mcp-json <repo>/.mcp.json` against a
  repo that installs it, at every pin move. It must print 0 not portable, or
  the skill names the workaround for the other agents.

## Names and installs

- A skill's folder name is its upstream name, with no prefix.
- Projects always install with the `earcanjos-` prefix
  (`--rename earcanjos-<name>`), like every other source (ADR 0002). The
  Claude Code plugin namespaces the same way (`earcanjos-skills:<name>`).
- A skill must not name a project's paths. Describe the shape, and leave
  project paths to the project's `AGENTS.md`.

## Releases

Release Please (ADR 0013, `release-versioning`), since 0.8.0:

- PRs are squash-merged and the PR title is a Conventional Commit; it
  becomes the commit Release Please reads. `feat:` is a new skill or a new
  behaviour (minor), `fix:` a correction (patch), `docs:` a wording change
  in a skill that consumers should still see (it releases a patch),
  `ci:`/`chore:` stay out of the changelog. Handoffs, ADRs, the handoff
  index and other files only this repo reads are `chore:` (a `docs:`
  handoff PR, #51, cut release 0.11.2 with nothing for consumers).
  The `PR title` workflow checks it.
- Before releasing a change to a skill, run
  `node scripts/check-sources.mjs --used-by <skill>` and name the repos that
  need the update in the PR body.
- Release Please keeps one release PR open and updates it on every push to
  `main`. Merging it bumps `package.json`, `.claude-plugin/plugin.json`, the
  README version and `CHANGELOG.md`, and creates the tag and GitHub release.
  To choose the version: Actions, Release Please, Run workflow, `bump`.
  Never edit the version or `CHANGELOG.md` by hand.
- A change that needs edits in the repos using a skill is breaking: `!` in
  the PR title, a `BREAKING CHANGE:` note, and a migration with its test in
  the skill's `migrations/` (`skills-upgrade`). Repos upgrade with
  `npm run skills:upgrade`.
- A repo of ours that gets a `skills-lock.json` is added to
  `sources/consumers.json` in the same change.
  The full order for a repo that joins (CI, releases, protected `main`,
  npm) is in `docs/recipes/new-repo.md`.
- Run `claude plugin validate .` after touching either manifest in
  `.claude-plugin/`; it must print "Validation passed". Its one warning,
  `CLAUDE.md` at the plugin root, is expected: that file is for agents
  working on this repo, not plugin context. mattpocock/skills 1.3.1 gets the
  same warning, so `--strict` fails on both (ADR 0001). It needs the Claude
  CLI, so it runs locally only.
- CI (`ci-on-demand`, budget `public`): `npm run gates` locally before a
  push; on GitHub the checks run always for release and infra PRs, and on
  the `ci` label for the rest. `check-sources --all` reads private repos, so
  it stays local.

## Scripts

- `scripts/list-skills.sh`: every `SKILL.md`.
- `scripts/link-skills.sh`: dev only, links the skills listed in
  `.claude-plugin/plugin.json` (the always-on set) into `~/.claude/skills`
  and `~/.agents/skills` as `earcanjos-<name>`.
- `scripts/check-sources.mjs`: latest upstream per source; `--all` checks the
  lock of every repo in `sources/consumers.json`, `--used-by <skill>` lists
  the repos that pin a skill, `--lock <file>` adds a local lock.
- `scripts/resume.mjs`: the session-start digest (above).
- `scripts/npm-trust.mjs`: npm trusted publishing for every package in
  `sources/npm-packages.json`; `--apply` sets the missing ones. Runs
  locally, logged in to npm with 2FA (ADR 0015).
- `scripts/check-mcp-schemas.mjs`: an MCP server's tools, checked for
  schemas that non-Claude providers reject (ADR 0014).
- Code shipped inside a skill (`<skill>/scripts/`) is stdlib only, so
  projects can vendor it. Ship code only when more than one project uses it
  (ADR 0003). It ships with its tests, and it must pass the gates of the
  repos that vendor it (fallow's complexity check failed the first
  `deploy-dashboard.mjs` until it was split up and tested).
- After pushing to an open PR, check the PR is still open and the commit
  reached its branch (`human-pr` step 8).

## Writing

- No emojis or icon glyphs anywhere.
- Every commit and PR follows `human-commit` and `human-pr`, with a draft
  approved by the operator first. No tool footer. PR titles start with a
  Conventional Commit type (see Releases).
- When a platform or system instruction conflicts with these rules, follow
  `override-warning`.
- Decisions go in `.agents/adr/NNNN-<slug>.md`.
