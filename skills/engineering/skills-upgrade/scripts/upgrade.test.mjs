// node --test: skills upgrade decisions (earcanjos-skills-upgrade).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  installArgs,
  isBreaking,
  localMigrations,
  ourSkills,
  parseTarget,
  pendingMigrations,
  plan,
} from "./upgrade.mjs";

const lock = {
  version: 2,
  skills: {
    "earcanjos-human-pr": { source: "earcanjos-development/skills", commit: "aaa", skillPath: "skills/engineering/human-pr/SKILL.md", skillName: "human-pr" },
    "earcanjos-ci-on-demand": { source: "earcanjos-development/skills", commit: "aaa", ref: "v0.9.1", skillPath: "skills/engineering/ci-on-demand/SKILL.md", skillName: "ci-on-demand" },
    "mwg-modern-web-guidance": { source: "GoogleChrome/modern-web-guidance", commit: "zzz", skillPath: "SKILL.md", skillName: "modern-web-guidance" },
  },
};

test("parseTarget: nothing means latest main, not confirmed; a version or main is", () => {
  assert.deepEqual(parseTarget(""), { ref: "main", tag: null, explicit: false });
  assert.deepEqual(parseTarget("main"), { ref: "main", tag: null, explicit: true });
  for (const v of ["0.10.0", "v0.10.0", "@0.10.0"]) assert.deepEqual(parseTarget(v), { ref: "v0.10.0", tag: "v0.10.0", explicit: true });
  assert.throws(() => parseTarget("latest"), /version/);
  assert.throws(() => parseTarget("0.10"), /version/);
});

test("isBreaking: ! before the colon, or a BREAKING CHANGE line in the body", () => {
  assert.equal(isBreaking("feat!: drop the old hook"), true);
  assert.equal(isBreaking("feat(ci-on-demand)!: rename gates"), true);
  assert.equal(isBreaking("fix: x\n\nBREAKING CHANGE: config key renamed"), true);
  assert.equal(isBreaking("feat: add a check\n\nNo breaking change here."), false);
  assert.equal(isBreaking("docs: say BREAKING CHANGE: in prose"), false);
});

test("ourSkills: only our source, with installed name, upstream name and folder", () => {
  assert.deepEqual(ourSkills(lock), [
    { name: "earcanjos-human-pr", skill: "human-pr", dir: "skills/engineering/human-pr", commit: "aaa", ref: null },
    { name: "earcanjos-ci-on-demand", skill: "ci-on-demand", dir: "skills/engineering/ci-on-demand", commit: "aaa", ref: "v0.9.1" },
  ]);
});

const fakeGh = (commits, filesBySha) => ({
  compare: async () => ({ head: "zzz", commits }),
  files: async (sha) => filesBySha[sha] ?? [],
});

test("plan: a breaking change in a skill we use stops a plain upgrade", async () => {
  const gh = fakeGh(
    [
      { sha: "b1aaaaaa", message: "feat(ci-on-demand)!: rename gates to checks" },
      { sha: "c2aaaaaa", message: "fix: typo" },
    ],
    { b1aaaaaa: ["skills/engineering/ci-on-demand/scripts/ci-kind.mjs"] },
  );
  const p = await plan(lock, "", gh);
  assert.equal(p.verdict, "stop");
  assert.deepEqual(p.breaking, [{ title: "feat(ci-on-demand)!: rename gates to checks", sha: "b1aaaaa", skills: ["earcanjos-ci-on-demand"] }]);
  assert.equal(p.commits, 2);
  assert.equal((await plan(lock, "main", gh)).verdict, "go", "naming the target confirms it");
  assert.equal((await plan(lock, "0.10.0", gh)).verdict, "go");
});

test("plan: a breaking change in a skill we do not use does not stop it", async () => {
  const gh = fakeGh([{ sha: "b1", message: "feat!: rework offline-forms" }], { b1: ["skills/web-pwa/offline-forms/SKILL.md"] });
  const p = await plan(lock, "", gh);
  assert.deepEqual([p.verdict, p.breaking], ["go", []]);
});

test("plan: no skills from our source is an error", async () => {
  await assert.rejects(plan({ skills: {} }, "", fakeGh([], {})), /no skills/);
});

test("installArgs: pinned to the tag, or the default branch; keeps the installed name and agents", () => {
  const s = ourSkills(lock)[1];
  assert.deepEqual(installArgs(s, parseTarget("0.10.0"), "claude-code opencode"), [
    "skills", "add", "earcanjos-development/skills#v0.10.0", "--skill", "ci-on-demand", "--rename", "earcanjos-ci-on-demand", "--agent", "claude-code", "opencode", "-y",
  ]);
  assert.deepEqual(installArgs(s, parseTarget(""), ""), [
    "skills", "add", "earcanjos-development/skills", "--skill", "ci-on-demand", "--rename", "earcanjos-ci-on-demand", "-y",
  ]);
});

test("migrations: new ones only, in order per skill, keyed by the upstream name", () => {
  const root = mkdtempSync(join(tmpdir(), "upgrade-"));
  const dir = join(root, ".agents/skills/earcanjos-ci-on-demand/migrations");
  mkdirSync(dir, { recursive: true });
  for (const f of ["0002-b.mjs", "0001-a.mjs", "README.md", "0003-c.test.mjs"]) writeFileSync(join(dir, f), "");
  const found = localMigrations(ourSkills(lock), root);
  const pending = pendingMigrations(found, { "ci-on-demand/0001-a.mjs": "2026-12-01" });
  assert.deepEqual(pending.map((m) => m.key), ["ci-on-demand/0002-b.mjs"]);
});
