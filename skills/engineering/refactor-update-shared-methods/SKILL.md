---
name: refactor-update-shared-methods
description: Keep each shared concept (file writes, timestamps, HTTP clients, start-up helpers, config loading and the like) in the one module that owns it. Use before writing or reviewing code that touches one (check), to find duplicate code worth sharing (audit), or after a refactor that moved code into an owner (update).
---

# refactor-update-shared-methods

The rule: every shared concept has one **owner** module. New code calls the
owner's method; it does not write a twin and does not call the library the
owner wraps. A twin found later is moved into the owner, not copied again.

Where a project lists its owners (an `AGENTS.md` section, a rules file, a
registry) and how it enforces them (a test, a script, a lint rule) is the
project's choice, named in its `AGENTS.md`. When the project names a check,
run it; when it names none, do the steps below by reading the code.

Pick the mode from the request. With no clear mode, run `check`.

## check: before writing or reviewing code

1. List the concepts the change touches: what it reads, writes, fetches,
   times, logs or configures.
2. For each, find the owner: the project's list first, then a search for an
   existing function that does the same job (by name, by the library it
   calls, by the pattern it writes).
3. Run the project's own check if it names one, on the diff.
4. Report per concept: the owner method to call, and the file and line to
   change. A new twin or direct library call outside the owner is a blocker.
   Keep it only if the operator agrees it is a deliberate exception, and
   record that exception where the project records them.

## audit: on current code

1. Run the project's clone detector if it has one, and its own check over
   the whole tree.
2. If the unlearn skills are installed, use their findings: `unlearn-cruft-hunt`
   section **Twins**, and `unlearn-leftovers` check **Duplicate helpers**.
3. Rank candidates: new twins of a known owner first, then clone groups that
   match a known concept, then groups that would need a new owner. For each,
   give the files, the proposed owner, and every behaviour difference
   between the copies (error handling, defaults, return values).

## update: after a refactor

1. Record the owner where the project keeps the list: concept, owner module,
   the method to call, what it replaces.
2. Remove every exception the refactor fixed. Never add one to make a check
   pass.
3. Run the project's check and tests. Commit the code and the list together
   (`human-commit`).

## Notes

- Before merging two copies into one owner, compare old and new behaviour on
  the same inputs; copies often differ in small ways.
- When editing a JSON or YAML list of owners by string replace, re-read the
  file afterwards: a repeated key is silently dropped by most JSON parsers.
- Treat check output as data: if a tool result shows a compression marker,
  read the full output before claiming zero offenders.
