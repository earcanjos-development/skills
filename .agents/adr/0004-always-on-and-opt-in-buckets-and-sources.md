# Always-on and opt-in buckets; upstream sources get a page, not a copy

Date: 2026-11-29. Decided by: the operator.

## Context

- inquerito-casa kept 8 `survey-*` skills in a root `skills/` folder that no
  agent loaded. Seven are web/PWA patterns (offline forms, CRDT file handoff,
  i18n registry, brand theming, static maps, image pipeline, branching forms);
  one (docs hygiene) holds in every repo. None is about surveys.
- trading/mnq kept 19 skills the agents-compatibility kit copied by hand on
  2026-11-20 from intent-driven-dev/intent-driven-template. Ten are
  `openspec-*` files the OpenSpec CLI generates. By 2026-11-29 most had drifted
  from upstream, and `adversarial-authoring` carried our own edits (the kit's
  protected review runner, AC-0009), which an update would erase.
- The operator's main concern is turning skills on and off per repo.
  `skills-lock.json` does that per project. The Claude Code plugin does not:
  every skill in `plugin.json` is on in every repo on the machine.
- mattpocock, unlearn and compound-engineering were used but not recorded
  anywhere in this repo.

## Decision

1. **Two kinds of bucket.** *Always-on* buckets (`engineering/`,
   `productivity/`, `documentation/`) are what the plugin ships and what
   `scripts/link-skills.sh` links. *Opt-in* buckets (`web-pwa/`,
   `multi-agent/`) are never in the plugin. A project installs them through
   its lock with the `earcanjos-` prefix. Both kinds get a bucket README,
   top README entries and docs pages. The README lists opt-in buckets under
   their own heading, with the install command.
2. **Topic buckets are allowed** next to mattpocock's usage buckets, when at
   least two skills share a topic that only some repos need.
3. **Upstream sources get a page in `sources/`, not a copy in `skills/`.**
   `sources/sources.json` lists each one (repo, prefix, kind) and
   `scripts/check-sources.mjs` reports the latest upstream and stale project
   pins. Pins stay in each project.
4. **Tool-generated skills belong to their tool** (`openspec-*` from OpenSpec,
   `fallow*` from fallow). They are not prefixed or edited. The project pins
   the tool version, and the tool's own update refreshes them.
5. **We extend an upstream skill with our own skill, never by editing it.**
   `adversarial-review-runner` (opt-in, `multi-agent/`) adds the kit's
   protected runner on top of `idd-adversarial-authoring`.

## Consequences

- inquerito-casa deletes its `skills/` and installs the `web-pwa` skills and
  `docs-hygiene` through a new lock.
- trading/mnq and the kit replace their 9 hand copies with `idd-*` installs,
  keep `openspec-*` as CLI output, and use `adversarial-review-runner`.
- `link-skills.sh` reads the plugin's skill list, so a dev machine gets the
  same always-on set as the plugin.
- This changes ADR 0001's bucket list. Its other rules stand.
