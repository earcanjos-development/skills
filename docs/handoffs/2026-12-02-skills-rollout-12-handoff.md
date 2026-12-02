---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-02T19:00:00Z"
title: "skills: open decisions answered with exact repos and places (branch protection, npm publishing access, install scripts); next steps"
summary: "Supersedes rollout-11 with precise answers. Branch protection: only the public repos (skills, form-engine, broadsheet) can have it on the Free plan; the three private ones answer 'Upgrade to GitHub Pro'. npm 'require 2FA, disallow tokens': the 7 @earcanjos packages, on npmjs.com or npm access set mfa=publish. Install-script warnings: core-js (optional, via jspdf) and esbuild (dev, via vite) in form-engine and inquerito-casa, esbuild in viabilidade. Next: skills#56, form-engine new-package check, the three decisions, viabilidade's first release, mnq fallow."
keywords: ["branch protection", "rulesets", "github free plan", "npm access mfa", "disallow tokens", "allowScripts", "install-scripts", "core-js", "esbuild", "form-engine", "trusted publishing"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs and node scripts/check-sources.mjs --all, then section 3 in order. Sections 2.1-2.3 are operator decisions: ask, then act."
repository: "earcanjos-development/skills"
branch: "main"
status: "closed"
status_note: "rollout-12 answers carried into rollout-13 for a clean session; form-pwa first publish found and handed over"
moved_to: "skills-rollout-13"
---

# Handoff: skills rollout, part 12 (2026-12-02, night)

Replaces `2026-12-02-skills-rollout-11-handoff.md` (closed in this PR). Read
rollout-10 sections 0-1 (start, where things live, how the operator works,
decisions) and rollout-11 sections 1-2 and 5 (new decisions, state, gotchas):
they still hold. This file answers the operator's questions on rollout-11's
gaps with the exact repos and places, and sets the next steps.

## 0. Start

```bash
cd /home/earcanjos3/joao/earcanjos/automation/skills
git switch main && git pull --ff-only
node scripts/resume.mjs
node scripts/check-sources.mjs --all   # expected: 0 problem(s)
npm run gates
```

State at writing: `check-sources --all` 0 problems; form-engine 0.2.1 on npm
for all 7 packages, published by "GitHub Actions" (trusted publishing) with
provenance; no npm token anywhere; open: skills#56.

## 1. Gaps already settled

- form-engine `NPM_TOKEN`: secret deleted, both npm tokens (`ea-github`,
  `earcanjos-token-cicd`) revoked by the operator. No repo holds an npm secret.
- skills#57 (rollout-11) merged.

## 2. Open decisions, with the exact answer to "which and where"

### 2.1 Branch protection on `main`

Checked with `gh api repos/<repo>/branches/main/protection` and
`.../rulesets` on 2026-12-02:

| Repo | Visibility | Can it be protected? | Today |
|---|---|---|---|
| skills | public | yes (free) | not protected, 0 rulesets |
| form-engine | public | yes (free) | not protected, 0 rulesets |
| broadsheet | public | yes (free) | not protected, 0 rulesets |
| inquerito-casa | private | **no**: "Upgrade to GitHub Pro or make this repository public" | — |
| viabilidade | private | **no**, same | — |
| substack-dumper | private | **no**, same | — |

Where: repo **Settings > Rules > Rulesets > New branch ruleset** (or
Settings > Branches). Target `main`; turn on "Require a pull request before
merging" and "Require status checks to pass" with the check **`ci-result`**
(skills, form-engine; broadsheet has no ci-on-demand yet).

Side effect to handle in the same change: Release Please's release PR and the
`bump` button push to `main` with `GITHUB_TOKEN`, and a PR opened by
`GITHUB_TOKEN` starts no CI, so `ci-result` never reports on it. Either add
`github-actions` (or a GitHub App) to the ruleset's bypass list, or add a
`RELEASE_TOKEN` secret (GitHub App token preferred) that the workflows already
use when present.

Recommendation: protect **form-engine** (it publishes to npm) and **skills**
(consumers install from `main`); leave broadsheet until it gets CI. Operator
decides; the operator merges everything by hand today, so the gain is a
guard against a direct push or a merge with red CI.

### 2.2 npm "Require two-factor authentication and disallow tokens"

Which: the 7 packages in `sources/npm-packages.json`: `@earcanjos/form-types`,
`form-media`, `form-geo`, `form-core`, `form-zip`, `form-pdf`, `forms`.

Where: npmjs.com > the package > **Settings** (URL
`https://www.npmjs.com/package/@earcanjos/<name>/access`) > **Publishing
access** > "Require two-factor authentication and disallow tokens" > Update
Package Settings. Or in a terminal, logged in, 2FA once:

```bash
for p in form-types form-media form-geo form-core form-zip form-pdf forms; do
  npm access set mfa=publish "@earcanjos/$p"; sleep 2
done
```

Trusted publishing keeps working with it (npm recommends it once OIDC works);
only token publishes are refused. Verify `mfa=publish` maps to "disallow
tokens" with `npm help access` / one package in the web UI before the loop.
If it works, a `--mfa` option in `npm-trust.mjs` can set it for every listed
package.

### 2.3 npm install-script warnings

npm 11 warns in `npm ci` about packages with install scripts that the
project's `allowScripts` has not approved:

| Package | Why it is installed | Repos | Needed? |
|---|---|---|---|
| `core-js` (postinstall prints a funding banner) | optional dependency of `canvg`, pulled by `jspdf` (form-pdf) | form-engine 3.51.0, inquerito-casa 3.50.0 | no: the script only prints a message |
| `esbuild` (postinstall checks its native binary) | dev dependency of `vite` / vitest | form-engine, inquerito-casa, viabilidade | yes: it verifies the platform binary |

Where: each repo, `npm install-scripts ls` to review, then
`npm install-scripts approve esbuild` (writes `allowScripts` in
`package.json`). Leave `core-js` unapproved (its script is a banner).
Today it is a warning only; it matters if npm starts blocking unapproved
scripts by default. One PR per repo, or one per repo bundled with its next
skills upgrade.

## 3. Next, in order

1. Merge skills#56 (release-versioning: baseline a repo that already released).
2. form-engine: a test that every workspace package is in
   `release-please-config.json` (packages and `linked-versions`), the
   manifest, and the publish loop; derive the publish order from the
   dependency graph instead of the hard-coded list. One PR there.
3. Ask the operator 2.1, 2.2, 2.3; act on the answers.
4. viabilidade's first release when the operator wants it (Actions >
   Release Please > Run workflow > `bump`); its first deploy fills its
   Deployments panel.
5. mnq fallow: its own session and rules.
6. `npm run records -- collect --index-only --write`, own `chore:` PR.

## 4. Operator-only chores

- `npm config delete email` (obsolete key in `~/.npmrc`, warns on every npm
  command).
- If form-engine's Pull requests list is still missing #14/#15: GitHub
  Support, ask to reindex the repository's search.
