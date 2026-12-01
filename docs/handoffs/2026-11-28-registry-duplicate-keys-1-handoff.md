---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-28T12:00:00Z"
title: "skills: refactor-update-shared-methods must fail on duplicate keys in registry.json"
summary: "load_registry uses plain json.loads, which keeps the last of two equal keys and drops the first without a word. In substack-dumper a hand edit added a second allowlist key for the same file; no test or scan noticed. Make the shipped script refuse duplicate keys, document it, release it, and let substack-dumper vendor the new copy and prove it has the feature."
keywords: ["refactor-update-shared-methods", "registry.json", "duplicate keys", "object_pairs_hook", "allowlist", "vendoring", "changeset"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Change load_registry in skills/engineering/refactor-update-shared-methods/scripts/shared_methods.py to reject duplicate JSON keys, add the docs and changeset, open the PR; then bump the lock in substack-dumper."
repository: "skills"
branch: "docs/handoff-registry-duplicate-keys"
head: "main at f947ebb (#1)"
status: "closed"
status_note: "MOVED 2026-11-29: fixed in substack-dumper (`refactor/shared-methods-owned-here`)"
moved_to: "ADR 0003, substack-dumper `CHANGELOG.md` 2026-11-29"
---

> **Status: MOVED 2026-11-29.** ADR 0003 keeps only the rule in this repo's
> skill, so the script stays in substack-dumper. The fix (duplicate keys refused,
> one-line errors, a test) landed there on branch
> `refactor/shared-methods-owned-here`. Sections 3-6 are evidence only.

# Handoff: registry.json duplicate keys (2026-11-28)

Origin: substack-dumper `docs/handoffs/2026-11-27-clone-cleanup-2-handoff.md`,
section 2 ("Slip worth a guard"). That repo vendors this skill's script, so the
fix starts here and is copied there afterwards (substack-dumper
`2026-11-27-earcanjos-skills-1-handoff.md`, section 4, explains that route).

## 1. Why

`registry.json` is the source of truth for every shared concept: owner, patterns
and the allowlist of known offenders. The allowlist is a JSON object keyed by file
path, and its one promise is "it may only shrink".

`load_registry` reads it with plain `json.loads`. When an object has the same key
twice, Python keeps the **last** value and drops the first, with no warning. So:

- A second allowlist entry for a file silently replaces the first reason.
- Two rules or two `scan` stacks with the same key do the same: one disappears.
- The allowlist can lose an entry without anyone removing it, so "only shrinks"
  can be broken without anyone seeing it, and a reviewer reading the file sees
  both lines and assumes both count.

What happened (substack-dumper PR #75, 2026-11-27): while editing `registry.json`
by string replace, the agent added a second
`"src/content_dumper/platforms/github_gists/client.py"` key to the `http-client`
allowlist. Neither `shared_methods.py scan`, `render --check` nor the project test
noticed. It was found by eye and merged by hand. Registry edits are made by agents
doing string replaces, so this will happen again.

## 2. What exists today

- `skills/engineering/refactor-update-shared-methods/scripts/shared_methods.py`,
  `load_registry(path)`: `json.loads(path.read_text(...))`, then a `schema`
  check (`shared-methods@1`). Every mode (`render`, `scan`, `check`) loads the
  registry through it.
- The same file reads a second JSON file in `scan_files`: the `paths_from` file
  named under `scan.<stack>` (in substack-dumper, `qa/pipeline.json`). It uses a
  bare `json.loads` too.
- `templates/python/test_shared_methods.py`: the project test template. It calls
  `sm.load_registry()` at import time, so a registry that fails to load fails
  the whole test module. Good: the guard needs no new wiring there.
- substack-dumper's copy, `scripts/shared_methods.py`, is byte-identical to this
  repo at `f947ebb` (checked 2026-11-28). Its test
  `test_vendored_script_matches_installed_skill` fails if the two differ.
- substack-dumper's live registry has no duplicate keys today (checked
  2026-11-28 with an `object_pairs_hook` probe), so the change will not break it.

## 3. The change

1. In `shared_methods.py`, add one stdlib helper that loads JSON and raises
   `ValueError` on a duplicate key, naming the file, the key and the
   object it sits in. `json.loads(text, object_pairs_hook=...)` gives each
   object's pairs in order; the hook checks for repeats and returns `dict(pairs)`.
2. Use it in `load_registry`, and in `scan_files` for the `paths_from` file, so
   no JSON this script reads can lose a key without an error.
3. Keep the CLI exit path the same: `main` already turns a load error into a
   non-zero exit. Check that the message reaches stderr in one readable line.
4. Add one test to `templates/python/test_shared_methods.py` that loads a
   registry with a duplicated allowlist key and expects `ValueError`. Write the
   input to a temp file from parts of the project's real registry (copy one rule,
   repeat one allowlist key), not as a literal JSON payload: substack-dumper's
   `tests/test_test_discipline.py` bans literal payloads in tests.

## 4. Our conditions (must all hold)

- **stdlib only.** Projects vendor the script and git hooks run it on a bare
  `python3`. `object_pairs_hook` is stdlib, so nothing new to install.
- **Byte-identical vendoring.** Projects copy the file unchanged; no
  project-specific edits in the shipped script.
- **No project paths in the skill** (AGENTS.md, "Names and installs"). The error
  names whatever path it loaded, never a substack-dumper path.
- **No literals** for test data and no emojis or icon glyphs anywhere.
- **Schema stays `shared-methods@1`.** Valid registries load exactly as before;
  only invalid ones now fail. No schema bump needed.
- **No CI.** Checks run locally; human-commit and human-pr drafts are approved by
  the operator before commit and PR.

## 5. Record the feature (so users can see they have it)

- `docs/engineering/refactor-update-shared-methods.md`:
  - **Common questions**: add "What if `registry.json` has the same key twice?",
    answer: the script refuses to load it and names the key, because JSON would
    otherwise keep only the last one.
  - **It's working if**: add "a registry with a repeated key fails `render`,
    `scan` and `check` with the key's name".
- `SKILL.md`, the paragraph on `registry.json`: one sentence saying duplicate keys
  are an error, so agents editing the registry know a string replace that repeats
  a key will be caught.
- A changeset (`npm run changeset`, minor for `refactor-update-shared-methods`:
  stricter loading), then `npm run version` and `npm run check-plugin-version`.
  The generated `CHANGELOG.md` entry is the record that says from which version
  the guard exists.
- `claude plugin validate .` if a manifest in `.claude-plugin/` changed.

## 6. Then, in substack-dumper (its own branch and PR, base main)

1. Bump `earcanjos-refactor-update-shared-methods` in `skills-lock.json` to the
   merged commit, run `npm run skills:restore`.
2. Copy the new script to `scripts/shared_methods.py` and the new test into
   `tests/test_shared_methods.py`.
3. Proof that it has the feature: `test_vendored_script_matches_installed_skill`
   passes, the new duplicate-key test passes, and a manual run against a
   temp copy of the registry with one repeated allowlist key exits non-zero and
   names the key.
4. Full suite, `scripts/dev/qa.sh --check`, `./dumper --help`, then a `CHANGELOG.md`
   entry, and mark section 2 of the clone-cleanup-2 handoff's follow-up done.

## 7. Index

`docs/handoffs/README.md` arrives with PR #2 (`docs/handoff-typescript-stacks-1`),
not yet on main. After #2 merges, `git merge main` into this branch and add this
handoff to the index's "Current" list, next to the TypeScript stacks one. The two
are independent; either can go first.
