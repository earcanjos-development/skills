# npm trusted publishing from one list and one script, not a skill

Date: 2026-12-02. Decided by: operator ("maybe just a script that will be
fed a json would be enough? or do we really need a skill?").

## Context

- form-engine publishes seven `@earcanjos/*` packages from its release
  workflow (form-engine#12). npm trusted publishing (OIDC) removes the
  long-lived `NPM_TOKEN`, but each package needs its own trusted-publisher
  setting on npm. The operator expects more packages, extracted utilities
  and other orgs.
- npm 11.15+ ships `npm trust github <pkg> --repo --file --env
  --allow-publish`, and `npm trust list`. It needs an existing package, an
  account with 2FA and a logged-in maintainer, so it runs on a person's
  machine, not in CI. npm allows one trusted publisher per package.

## Decision

- `sources/npm-packages.json` lists every package we publish, grouped by
  the repo, workflow file and environment allowed to publish it.
- `scripts/npm-trust.mjs` (stdlib, tested) checks each package against npm
  and, with `--apply`, sets up the missing ones. It never replaces an
  existing, different publisher, and it reports packages not yet on npm.
- No skill: nothing here runs in the consumer repos or guides an agent
  there; it is one maintenance tool, like `check-sources`.

## Consequences

- A new package goes into the JSON in the PR that adds it to its repo's
  release config; then the operator runs `node scripts/npm-trust.mjs
  --apply` once.
- npm's docs say a new trusted publisher must publish once within 2 days or
  it expires. Run `--apply` shortly before merging a release PR, not weeks
  ahead; `node scripts/npm-trust.mjs` (check mode) any time.
- A brand-new package needs one first publish with a token or by hand
  before trust can be set.
- If a second repo needs the publish workflow from form-engine#12, that
  workflow becomes a template in `release-versioning` (ADR 0003).
