---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-01T00:30:00Z"
title: "skills: first deploys from the dashboards, release 0.7.0, lock updates, then mnq and substack-dumper"
summary: "deploy-on-release is live in inquerito-casa and viabilidade (Cloudflare Git builds disconnected, secrets set, dashboards #21 and #15 open, nothing deployed through them yet). merge-safe-records landed from another session. Next: first dashboard deploys, release 0.7.0, lock updates, adopt merge-safe-records here, then mnq fallow and substack-dumper's trailer rule."
keywords: ["deploy-on-release", "cloudflare", "release", "merge-safe-records", "compound"]
cwd: "/home/earcanjos3/joao/earcanjos/automation/skills"
resume_focus: "Run node scripts/resume.mjs. Check the two Deploy dashboard issues. node scripts/check-sources.mjs --all must stay at 0 problem(s) after every merge."
repository: "earcanjos-development/skills"
branch: "main"
---

# Handoff: skills rollout, part 7 (2026-12-01)

Replaces `2026-11-30-skills-rollout-6-handoff.md`. Self-contained: no earlier
handoff is needed to continue.

## 1. Where things stand

- **skills repo**, version 0.6.0 released; on `main` and waiting for 0.7.0:
  `deploy-on-release` (#25), `merge-safe-records` (#26, from a substack-dumper
  session), and the compound PR from this session (human-pr step 8,
  Cloudflare gotchas, ADR renumber).
  - always-on: `human-commit`, `human-pr`, `release-versioning`,
    `deploy-on-release`, `fallow-baseline`, `refactor-update-shared-methods`,
    `override-warning`, `docs-hygiene`, `merge-safe-records`; user-invoked:
    `co-auth-ai`.
  - ADRs: 0009 no agent credit by default (`co-auth-ai` on request), 0010
    web-pwa skills reference form-engine and modern-web-guidance, 0011
    deploy on release, 0012 merge-safe records (was a second 0011; renamed
    in the compound PR).
  - The README has a TL;DR, a contents index, "Reference, never copy",
    opt-in and opt-out commands, and examples from our repos.
  - `check-sources.mjs --all`: **0 problem(s)** on 2026-12-01.
- **Consumers** (`sources/consumers.json`):

  | Repo | Skills from here | Tools | Deploy |
  |---|---|---|---|
  | inquerito-casa | release-versioning, docs-hygiene, fallow-baseline, 7 web-pwa, modern-web-guidance-offline (+ mwg) | fallow 3.51.0, wrangler 4.169.1 | deploy-on-release, 4 targets; dashboard issue #21 |
  | viabilidade | release-versioning, fallow-baseline, modern-web-guidance-offline (+ mwg) | fallow 3.51.0, wrangler 4.169.1 | deploy-on-release, 1 target; dashboard issue #15 |
  | form-engine | fallow-baseline, 6 web-pwa, modern-web-guidance-offline (+ mwg) | fallow 3.51.0 | npm on `v*` tag; `verify.yml` on PRs |
  | substack-dumper | human-commit, human-pr, override-warning, co-auth-ai, refactor-update-shared-methods | none | none |
  | mnq-lab/mnq | idd bulk apply | OpenSpec 2.2.0 + schema | its own |
  | mnq-lab/agents-compatibility | kit v8 | schema | none |

- **Cloudflare** (operator, done 2026-11-30): `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` secrets in inquerito-casa and viabilidade; Git
  builds disconnected on `inquerito-casa`, `inquerito-casa-moura`,
  `viabilidade`. `inquerito-casa-earcanjos` and `inquerito-casa-ediane` do not
  exist yet: their first deploy creates them with `earcanjos.imov.bid` and
  `ediane.imov.bid` (routes in their configs). moura's domains stay
  dashboard-managed (it has a hand-added second route). The apex `imov.bid`
  serves something else: never route it (test
  `scripts/brand/deploy-targets.test.ts`, inquerito-casa `AGENTS.md`).
- **Dashboards:** both issues exist and list every target as "never
  deployed". No deploy has run through the new workflow yet.

## 2. Next, in order

1. **Merge the compound PR** (`docs/compound-rollout-6`): human-pr step 8,
   deploy-on-release Cloudflare gotchas, AGENTS.md shipped-code rule, README
   lock note, ADR 0012 rename, this handoff.
2. **First deploys, with the operator.** Pin both dashboard issues. Tick
   `default` on viabilidade#15 and on inquerito-casa#21, then `moura`. Check
   the table fills (status, URL, commit, run) and the box clears. This is the
   first real run of the issue trigger and of `wrangler deploy` from CI.
   - If earcanjos or ediane fails on the domain, the token lacks *Zone >
     Workers Routes > Write* on `imov.bid`.
   - Tick earcanjos and ediane only when those brands should be public: the
     next release's Deploy all creates them anyway. Remove their
     `wrangler.<id>.jsonc` and `deploy.json` entries if they are not ready.
3. **Release 0.7.0** (`release/next`, `GITHUB_TOKEN=$(gh auth token) npm run
   version`, `check-plugin-version`, `claude plugin validate .`). Changesets
   waiting: deploy-on-release (minor), merge-safe-records (minor), the
   compound patch.
4. **Lock updates** (one PR per repo; a lock pins skills `main`, so these can
   go before the release once step 1 merges):
   - inquerito-casa and viabilidade: add `earcanjos-deploy-on-release`.
     Their vendored `.github/scripts/deploy-dashboard.mjs` matches the
     template; diff it after any template change.
   - substack-dumper: refresh `human-pr` (step 8); `merge-safe-records` is
     already its own (it came from there).
5. **Adopt merge-safe-records here.** This repo still hand-edits
   `docs/handoffs/README.md` and closes handoffs with a banner. Follow the
   skill's "Setting it up in a repo": `migrate-handoffs`, index markers,
   `collect`. `node skills/documentation/merge-safe-records/scripts/records.mjs handoffs`
   already lists every handoff here as "no status".
6. **substack-dumper's trailer rule** (in a substack-dumper session):
   `AGENTS.md` line 252 still says "The `Co-Authored-By` commit trailer is
   wanted". Change it to "choose `co-auth-ai` per commit" (ADR 0009).
7. **fallow in mnq** (mnq session, its own rules: `node .agents/scripts/resume.ts`,
   ADR via `node packages/cli/scripts/adr.ts new`, merge with
   `npm run mnq -- pr`). Workspace monorepo; 108 findings unconfigured (26
   unused files, likely missing entries), 2.8% duplication. Check overlap with
   its `js-exceptions.ts` first; its checks do not run from a worktree. Then
   add `"fallow": {"package": "package.json"}` to its `consumers.json` line.

## 3. Open, smaller

- **Opt-in PR previews:** Cloudflare's PR preview comments stopped with the
  Git builds. A `preview` label running `wrangler versions upload` from
  Actions is the candidate, if wanted.
- **inquerito-casa `deploy.yml`** still publishes `dist/default` to GitHub
  Pages on every merge (Actions minutes, not Cloudflare). Ask whether Pages
  is still used; remove the job if not.
- **inquerito-casa stale remote branches** (operator or older work, not
  touched): `chore/per-brand-wrangler-configs`, `chore/production-brands-imov-bid`,
  `chore/release-please-versioning`, `docs/handout-update-2026-11-30`,
  `fix/gh-pages-permissions`, `refactor/migrate-to-earcanjos-forms`.
  viabilidade: `docs/agent-git-workflow`, `docs/handout-next-steps`,
  `feat/excel-template-clone`. skills: `feat/merge-safe-records` (its PR is
  closed; owned by the other session).
- **form-engine:** a test for the `packages/README.md` rules; root
  devDependencies `fflate`, `jspdf`, `zod` reported unused; push over HTTPS
  (SSH key rejected).
- **First viabilidade release:** after the first `feat:` or `fix:` merges,
  the Release PR should open, and merging it now also deploys.
- **mattpocock-skills plugin** 1.3.1 vs upstream v1.3.2; kit Cursor retest;
  substack-dumper `skills` CLI 1.9.0 vs 1.9.1.
- **fallow backlogs** (not blocking): inquerito-casa 55 dead-code, 2.06%
  duplication; form-engine 3 dead-code.

## 4. Gotchas learned

- **Check a PR is open before pushing to it**, and that the commit reached
  the branch after (`human-pr` step 8). skills#19 merged before its rework;
  recovering took skills#21, a second release PR and two lock re-pins.
- **Another session may land work in parallel** (skills#26 took ADR 0011 at
  the same time as #25). Before numbering an ADR or editing shared files,
  pull `main`; `merge-safe-records` (step 5) removes most of these clashes.
- **Cloudflare Workers:** no commit-message skip (that is Pages only); the
  first `wrangler deploy` creates the Worker; a `routes` list replaces
  hand-added routes; custom domains need *Zone > Workers Routes > Write*.
  Details in `deploy-on-release`.
- **Template code must pass the consumer's gates:** the first
  `deploy-dashboard.mjs` failed fallow's complexity check in inquerito-casa.
- **inquerito-casa keeps unit tests beside their code**:
  `tests/architecture.test.ts` lists the only files allowed in `tests/`.
- `gh pr merge`, repo settings, Cloudflare and secrets are the operator's.
  `gh pr edit` fails: use `gh api -X PATCH repos/{o}/{r}/pulls/N -F body=@file`.
- form-engine: `git push https://github.com/earcanjos-development/form-engine.git <branch>`.
- `npm run version` needs `GITHUB_TOKEN`. The skills CLI rejects a tree URL
  with a slash in the branch.
