// node --test: npm trusted publishing from sources/npm-packages.json.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { NeedsOtp, decide, otpUrl, parseList, run, targets, trustArgs } from "./npm-trust.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const pub = { repo: "org/lib", workflow: "release-please.yml", environment: "npm" };
const cfg = { publishers: [{ ...pub, packages: ["@s/a", "@s/b"] }, { repo: "org/other", workflow: "publish.yml", packages: ["@s/c"] }] };

test("targets: one row per package, filter by repo, no duplicates, workflow is a file", () => {
  assert.deepEqual(targets(cfg).map((t) => t.pkg), ["@s/a", "@s/b", "@s/c"]);
  assert.deepEqual(targets(cfg, "org/other"), [{ pkg: "@s/c", repo: "org/other", workflow: "publish.yml", environment: null }]);
  assert.throws(() => targets({ publishers: [{ ...pub, packages: ["@s/a"] }, { ...pub, packages: ["@s/a"] }] }), /twice/);
  assert.throws(() => targets({ publishers: [{ ...pub, workflow: ".github/workflows/x" }] }), /\.yml/);
});

test("the repo's own list is valid", () => {
  const list = targets(JSON.parse(readFileSync(join(here, "../sources/npm-packages.json"), "utf8")));
  assert.ok(list.length >= 7);
});

test("parseList: empty is none; fields found at any depth; unreadable is null", () => {
  assert.deepEqual(parseList(""), []);
  assert.deepEqual(parseList("[]"), []);
  assert.deepEqual(parseList(JSON.stringify([{ id: "1", type: "github", claims: { repository: "org/lib", workflow_ref: { file: "release-please.yml" }, environment: "npm" } }])),
    [{ repo: "org/lib", workflow: "release-please.yml", environment: "npm" }]);
  assert.deepEqual(parseList(JSON.stringify({ trustedPublishers: [{ repository: "org/lib", file: ".github/workflows/release-please.yml" }] })),
    [{ repo: "org/lib", workflow: ".github/workflows/release-please.yml", environment: null }]);
  // npm 11.19's real output for one publisher (form-types, 2026-12-02).
  const real = { id: "7251c755", type: "github", file: "release-please.yml", repository: "earcanjos-development/form-engine", environment: "npm", permissions: ["createPackage", "createStagedPackage"] };
  assert.deepEqual(parseList(JSON.stringify(real)), [{ repo: "earcanjos-development/form-engine", workflow: "release-please.yml", environment: "npm" }]);
  assert.equal(decide({ repo: "earcanjos-development/form-engine", workflow: "release-please.yml", environment: "npm" }, { exists: true, list: parseList(JSON.stringify(real)) }).state, "ok");
  assert.equal(parseList("not json"), null);
  assert.equal(parseList(JSON.stringify({ error: { code: "E401" } })), null);
  assert.equal(parseList(JSON.stringify([{ id: "1" }])), null);
});

test("decide: missing package, unknown, to set, ok, mismatch", () => {
  assert.equal(decide(pub, { exists: false, list: [] }).state, "missing-package");
  assert.equal(decide(pub, { exists: true, list: null }).state, "unknown");
  assert.equal(decide(pub, { exists: true, list: [] }).state, "set");
  assert.equal(decide(pub, { exists: true, list: [{ repo: "Org/Lib", workflow: ".github/workflows/release-please.yml", environment: "npm" }] }).state, "ok");
  assert.equal(decide(pub, { exists: true, list: [{ repo: "org/lib", workflow: "release-please.yml", environment: null }] }).state, "mismatch");
});

test("trustArgs: the npm trust github command", () => {
  assert.deepEqual(trustArgs({ pkg: "@s/a", ...pub }), ["trust", "github", "@s/a", "--repo", "org/lib", "--file", "release-please.yml", "--env", "npm", "--allow-publish", "--yes"]);
});

const fakeReg = (state) => {
  const created = [];
  return {
    created,
    exists: (p) => state[p] !== "absent",
    list: (p) => (state[p] === "set" ? [{ repo: "org/lib", workflow: "release-please.yml", environment: "npm" }] : state[p] === "other" ? [{ repo: "org/old", workflow: "x.yml" }] : []),
    create: (t) => { created.push(t.pkg); return true; },
  };
};

test("run: check mode changes nothing; apply sets only the missing ones; problems give exit 1", async () => {
  const list = targets({ publishers: [{ ...pub, packages: ["@s/a", "@s/b", "@s/c", "@s/d"] }] });
  const state = { "@s/a": "set", "@s/b": "none", "@s/c": "other", "@s/d": "absent" };
  const lines = [];
  const reg = fakeReg(state);
  assert.equal(await run(list, { reg, log: (l) => lines.push(l), pause: async () => {} }), 1);
  assert.deepEqual(reg.created, []);
  assert.match(lines.join("\n"), /ok +@s\/a[\s\S]*to set +@s\/b[\s\S]*mismatch +@s\/c[\s\S]*not on npm +@s\/d/);
  const reg2 = fakeReg(state);
  await run(list, { apply: true, reg: reg2, log: () => {}, pause: async () => {} });
  assert.deepEqual(reg2.created, ["@s/b"]);
  const done = fakeReg({ "@s/a": "set" });
  assert.equal(await run(targets({ publishers: [{ ...pub, packages: ["@s/a"] }] }), { apply: true, reg: done, log: () => {} }), 0);
});

test("2FA: the link is found, the run waits for approval once, then reads the setting", async () => {
  const eotp = '{"error":{"code":"EOTP","authUrl":"https://www.npmjs.com/auth/cli/0c49-ab"}}';
  assert.equal(otpUrl(eotp), "https://www.npmjs.com/auth/cli/0c49-ab");
  assert.equal(otpUrl("npm error code E404"), null);
  let asked = 0;
  let calls = 0;
  const reg = {
    exists: () => true,
    list: () => { if (calls++ === 0) throw new NeedsOtp("https://www.npmjs.com/auth/cli/x"); return [{ repo: "org/lib", workflow: "release-please.yml", environment: "npm" }]; },
    create: () => true,
  };
  const lines = [];
  const code = await run(targets({ publishers: [{ ...pub, packages: ["@s/a"] }] }), { reg, log: (l) => lines.push(l), approve: async () => { asked++; } });
  assert.deepEqual([code, asked], [0, 1]);
  assert.match(lines[0], /^ok/);
});
