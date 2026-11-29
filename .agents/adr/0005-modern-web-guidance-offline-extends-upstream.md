# viabilidade's modern-web-guidance edits become our own skill

Date: 2026-11-29. Decided by: the operator (option a of the skills-rollout-1
handoff, section 2 item 3).

## Context

viabilidade installed `modern-web-guidance` without the `mwg-` prefix, and
commit `743d4db` (2026-11-26) edited the installed copy:

- an "Offline / local-first retrieval" section in `SKILL.md`;
- `index.json`, an id-to-path map of the 210 guides;
- `validate.py`, a check of the guide corpus (refs resolve, no duplicates,
  fences balanced, no hardcoded `--skill-version`, index in sync);
- the `--skill-version` token dropped from the `search` command;
- `guides/` untracked and gitignored.

Reinstalling as `mwg-modern-web-guidance` erases all of it. ADR 0004 says we
extend an upstream skill with our own, never by editing it.

## Decision

1. The offline part becomes `web-pwa/modern-web-guidance-offline`, opt-in,
   installed next to `mwg-modern-web-guidance`. It tells the agent to read
   `guides/<topic>/<id>.md` from the installed upstream folder when `npx`
   cannot run.
2. `index.json` is dropped: the file names already map ids to paths, and a
   second map goes stale on every upstream release.
3. `validate.py` is dropped. Checking the corpus is upstream's job; we report
   broken guides there. ADR 0003 also says to ship code only when more than one
   project uses it, and only viabilidade did.
4. The `--skill-version` token stays as upstream writes it.
5. A project may still gitignore the upstream `guides/`. The skill tells the
   agent to restore skills from the lock when the folder is missing.

## Consequences

- viabilidade reinstalls `mwg-modern-web-guidance` unedited and adds
  `earcanjos-modern-web-guidance-offline`, with `skills` 1.9.1 and the
  `skills:*` scripts as inquerito-casa has them.
- Any web repo gets the same pair with two `skills add` lines, and an upstream
  update is a plain reinstall.
