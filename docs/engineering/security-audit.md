## What it does

Two optional security steps for a JS/TS repo, sharing one tested script set that runs the same everywhere. The cheap one is `npm audit` behind a severity threshold and an allowlist (`audit.mjs check`), with a fix that only applies in-range updates and suggests `overrides` pins for the rest (`audit.mjs fix`). The deep one is Safeguard's SCA (`sca.mjs`), which a plan meters, so it stays behind a manual tick or a calling workflow. A setup script wires a repo up (`audit-setup.mjs`), and the same scripts run from localhost, a manual workflow run, or a release workflow that calls `security.yml`.

## When to reach for it

- A repo wants security checks that cost nothing by default and run when
  asked - the same philosophy as `ci-on-demand`.
- npm audit findings need triaging: which ones are above the bar, which
  are accepted and why, what a fix would touch.
- A pipeline needs the Safeguard SCA step without it ever firing on a
  push, because the plan (the free tier scans 100 components a month)
  would run out.

## Common questions

**Why not a wrapper dependency (audit-ci, better-npm-audit)?** Both are
alive again, but the skill needs zero dependencies on purpose: the repo
keeps its stdlib-only rule, the check runs where `npm install` never
happened (a sparse CI job), and the allowlist policy - reason and expiry
required - is three pure functions with tests.

**Why is `--force` refused?** `npm audit fix --force` can bump
semver-major, even backwards to an older vulnerable major. A breaking
bump is a decision; the script suggests the `overrides` pin or the parent
bump and leaves the edit to a person.

**Can the audit gate run in the pre-push hook?** It needs the npm
registry, so only in repos where every clone is online. Even then it is
an opt-in line in the `gates` command, not a default.

**Safeguard locally?** The CLI signs in once with `safeguard login`
(there is no API-key env var for local use); `sca.mjs` explains both
routes when the key is missing.

**The skills repo itself?** It self-hosts: `audit-setup.mjs apply`
writes its workflow with the scripts' source path
(`skills/engineering/security-audit/scripts`), and `check` accepts
exactly that variant. A consumer workflow there, or the self-hosted one
in a consumer repo, is drift.

## It's working if

- A manual Security run with `audit` ticked finishes in seconds, no
  install step.
- `audit.mjs check` exits 1 on a real finding, and the finding passes
  once an allow entry with a reason and a future expiry covers it.
- `audit.mjs fix --force` is refused with the `overrides` suggestion.
- The `sca` job without the `SAFEGUARD_API_KEY` secret fails with the
  instruction to add it, not with a stack trace.
