// node --test: sync-plugin-version.mjs's check and replacement paths.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { pluginVersion, replaceVersion, versionsMatch } from "./sync-plugin-version.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = readFileSync(join(repo, ".claude-plugin", "plugin.json"), "utf8");

test("versionsMatch detects a match and a mismatch", () => {
  const source = '{"version": "1.2.3"}';
  assert.equal(versionsMatch(source, "1.2.3"), true);
  assert.equal(versionsMatch(source, "1.2.4"), false);
  assert.equal(pluginVersion(source), "1.2.3");
});

test("replaceVersion rewrites only the version line and keeps formatting", () => {
  const source = '{\n  "name": "x",\n  "version": "0.1.0",\n  "skills": ["a"]\n}\n';
  const updated = replaceVersion(source, "0.2.0");
  assert.equal(updated, '{\n  "name": "x",\n  "version": "0.2.0",\n  "skills": ["a"]\n}\n');
  assert.equal(versionsMatch(updated, "0.2.0"), true);
});

test("replaceVersion works on the real plugin manifest and round-trips", () => {
  const original = pluginVersion(manifest);
  const updated = replaceVersion(manifest, "9.9.9");
  assert.ok(updated, "the version field must be replaceable in plugin.json");
  assert.equal(pluginVersion(updated), "9.9.9");
  assert.deepEqual(JSON.parse(updated).skills, JSON.parse(manifest).skills);
  assert.equal(replaceVersion(updated, original), manifest);
});

test("replaceVersion returns null when there is no version field", () => {
  assert.equal(replaceVersion('{"name": "x"}', "1.0.0"), null);
});
