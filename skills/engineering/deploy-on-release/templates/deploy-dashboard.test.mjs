// node --test .github/scripts/deploy-dashboard.test.mjs
// Vendored from earcanjos-development/skills with deploy-dashboard.mjs.
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  listTargets,
  mergeResults,
  parseWranglerLog,
  queue,
  readState,
  renderBody,
  select,
  stripJsonc,
  ticked,
} from "./deploy-dashboard.mjs";

function repoWith(files) {
  const dir = mkdtempSync(join(tmpdir(), "deploy-dashboard-"));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
}

const targets = [
  { id: "default", config: "wrangler.jsonc", worker: "app" },
  { id: "moura", config: "wrangler.moura.jsonc", worker: "app-moura" },
];

test("stripJsonc keeps strings and drops comments and trailing commas", () => {
  const text = '// top\n{ "a": "http://x//y", /* b */ "c": [1, 2,], }';
  assert.deepEqual(JSON.parse(stripJsonc(text)), { a: "http://x//y", c: [1, 2] });
});

test("listTargets reads every wrangler config, default first", () => {
  const dir = repoWith({
    "wrangler.moura.jsonc": '{ "name": "app-moura" }',
    "wrangler.jsonc": '// c\n{ "name": "app", }',
    "wrangler.toml": "ignored",
    "other.jsonc": "{}",
  });
  assert.deepEqual(listTargets(dir), targets);
});

test("select takes all, ids, and rejects unknown ids", () => {
  assert.equal(select("all", targets).length, 2);
  assert.deepEqual(select("moura", targets), [targets[1]]);
  assert.deepEqual(select("", targets), []);
  assert.throws(() => select("moura nope", targets), /unknown target\(s\): nope/);
});

test("ticked finds checked rows only", () => {
  const body = "- [ ] <!-- target:all --> a\n- [x] <!-- target:moura --> m\n- [X] <!-- target:default --> d";
  assert.deepEqual(ticked(body), ["moura", "default"]);
});

test("readState survives a missing or broken block", () => {
  assert.deepEqual(readState("no state"), {});
  assert.deepEqual(readState("<!-- deploy-state {broken} -->"), {});
  assert.deepEqual(readState('<!-- deploy-state {"moura":{"status":"deployed"}} -->'), { moura: { status: "deployed" } });
});

test("parseWranglerLog finds custom domains, workers.dev and the version", () => {
  const log = [
    "Deployed app-moura triggers (0.5 sec)",
    "  https://app-moura.acct.workers.dev",
    "  moura.example.com (custom domain)",
    "Current Version ID: 1234abcd-aaaa-bbbb-cccc-1234567890ab",
  ].join("\n");
  assert.deepEqual(parseWranglerLog(log), {
    urls: ["https://moura.example.com", "https://app-moura.acct.workers.dev"],
    version: "1234abcd-aaaa-bbbb-cccc-1234567890ab",
  });
});

test("queue and mergeResults track one run", () => {
  const state = queue({ moura: { status: "deployed", urls: ["https://old"] } }, targets, "7");
  assert.equal(state.default.status, "queued");
  const merged = mergeResults(state, [{ id: "moura", status: "failed", at: "t", run: "7" }], "7");
  assert.equal(merged.moura.status, "failed");
  assert.deepEqual(merged.moura.urls, ["https://old"]);
  assert.equal(merged.default.status, "failed (no result)");
});

test("renderBody lists every target with an unticked box and round-trips state", () => {
  const body = renderBody(targets, { moura: { status: "deployed", sha: "abcdef123", urls: ["https://m.example"] } }, "o/r");
  assert.match(body, /- \[ \] <!-- target:all --> \*\*Deploy all\*\* \(2 Workers\)/);
  assert.match(body, /- \[ \] <!-- target:moura -->/);
  assert.deepEqual(ticked(body), []);
  assert.equal(readState(body).moura.sha, "abcdef123");
  assert.match(body, /\| default \| `app` \| never deployed \|/);
});
