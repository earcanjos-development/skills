# Security audit on demand: npm audit as the cheap gate, Safeguard SCA as the metered step

Date: 2026-12-09. Decided by: operator, in the inquerito-casa session
("I want to have a NPM audit ... fixes ... and I want to have some
optional pipeline/workflows to run those OPTIONALLY"; "it's not SNYK is
safeguard.sh/products/sca ... I don't use it extensively because it has
some limits, but I want to have it available as a pipeline step"; "NPM
audit fix is our cheap security step for security pipeline"; "DO it all
you can without me").

## Context

- Every JS/TS repo of ours needs the same security steps, importable the
  way the CI stack already is, and the operator did not trust the skills
  repo for "pipelines and scripts" on instinct. ADR 0013 already settled
  the shape, though: a skill carrying tested scripts plus workflow
  templates, scripts running from the installed skill, one setup command
  per repo, and `ci-on-demand`'s "Add a check" recipe (a boolean input, a
  job gated on it, `smoke` as the model).
- npm audit is built into npm, reads `package-lock.json`, needs no
  install, and finishes in seconds; `npm audit fix` only applies
  in-range fixes. The wrappers that add allowlists (audit-ci,
  better-npm-audit) revived in late 2026, but they are dependencies, and
  our skills ship stdlib-only code so projects can vendor it (ADR 0003
  practice).
- Safeguard's SCA is CLI-only in CI (no published Action): `safeguard ci
  scan --local --wait --fail-on <sev>` over a checkout, authorized by a
  `SAFEGUARD_API_KEY` (scopes `scans:trigger`, `scans:read`). The free
  tier meters 100 components and at least one on-demand scan a month -
  the operator's "some limits". So it must never fire on an automatic
  trigger.
- `npm audit fix --force` can bump semver-major, even backwards; npm's
  own docs say overrides in the root `package.json` are the reviewable
  way to pin a transitive dependency. Dependabot never updates overrides.

## Decision

1. **A new always-on skill, `engineering/security-audit`**, ADR 0013's
   shape: three stdlib scripts with node:test suites
   (`audit.mjs`, `sca.mjs`, `audit-setup.mjs`), run from the installed
   skill so `npx skills update` upgrades every caller.
2. **A standalone `.github/workflows/security.yml`, never edits to
   `checks.yml`.** ci-setup's rule holds: a written workflow is never
   merged into. `audit-setup.mjs` writes the file once from the template
   and `check` reports drift, the way `ci-setup.mjs check` does. Any
   workflow can call it (`uses:` with `audit:`/`sca:` booleans); a
   release workflow is the natural caller.
3. **npm audit is the cheap gate.** `audit.mjs check` re-implements
   nothing: `npm audit --json`, a severity threshold, an allowlist where
   every entry needs a reason and an expiry - both enforced by the
   script, not prose. `audit.mjs fix` runs `npm audit fix` and refuses
   `--force`, printing the `overrides` pin or parent bump instead. A
   breaking bump stays a person's decision.
4. **Safeguard SCA is the metered deep step.** `sca.mjs` installs the
   pinned CLI (config `sca.version`) and runs `ci scan --local --wait
   --fail-on` (config `sca.failOn`, Safeguard's scale). The job has no
   automatic trigger: a manual tick or a calling workflow only, so the
   plan's quota is spent only when someone asks.
5. **No wrapper dependency.** The allowlist policy is three pure
   functions; a dependency would add an install to a job whose whole
   point is to run without one.
6. **The audit gate is not a default pre-push gate.** It needs the npm
   registry, and the operator asked for optional steps; a repo may add
   it to its `gates` command itself.

## Consequences

- A repo adopts it in its own PR: `skills:add`, `audit-setup.mjs
  apply`, and - the one operator step - the `SAFEGUARD_API_KEY` secret
  from the Safeguard account. Without the secret the `sca` job fails
  with the instruction, by design.
- The audit job needs no `npm ci` (npm audit reads the lockfile), so it
  costs seconds; the sca job needs only a checkout (`--local`).
- An allowlist entry without a reason fails the gate, so accepted risk
  stays written down and expires.
- If overrides automation is ever wanted, that is Renovate (it extracts
  `overrides`; Dependabot does not) - a separate decision, not this one.
