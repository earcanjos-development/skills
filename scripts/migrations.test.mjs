// node --test: every skill migration is named, numbered and tested (skills-upgrade).
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "skills");

export function migrationProblems(files) {
  const scripts = files.filter((f) => f.endsWith(".mjs") && !f.endsWith(".test.mjs"));
  const problems = [];
  scripts.forEach((f, i) => {
    if (!/^\d{4}-[a-z0-9-]+\.mjs$/.test(f)) problems.push(`${f}: name must be NNNN-<slug>.mjs`);
    else if (Number(f.slice(0, 4)) !== i + 1) problems.push(`${f}: numbers must run 0001, 0002, ... without gaps`);
    if (!files.includes(f.replace(/\.mjs$/, ".test.mjs"))) problems.push(`${f}: no ${f.replace(/\.mjs$/, ".test.mjs")}`);
  });
  return problems;
}

test("migrationProblems: names, order and tests", () => {
  assert.deepEqual(migrationProblems(["0001-a.mjs", "0001-a.test.mjs"]), []);
  assert.deepEqual(migrationProblems(["0002-b.mjs", "0002-b.test.mjs"]), ["0002-b.mjs: numbers must run 0001, 0002, ... without gaps"]);
  assert.deepEqual(migrationProblems(["0001-a.mjs"]), ["0001-a.mjs: no 0001-a.test.mjs"]);
  assert.deepEqual(migrationProblems(["fix.mjs", "fix.test.mjs"]), ["fix.mjs: name must be NNNN-<slug>.mjs"]);
});

test("every skill's migrations/ follows the rules", () => {
  const problems = [];
  for (const bucket of readdirSync(root)) {
    if (!existsSync(join(root, bucket)) || bucket.endsWith(".md")) continue;
    for (const skill of readdirSync(join(root, bucket))) {
      const dir = join(root, bucket, skill, "migrations");
      if (existsSync(dir)) problems.push(...migrationProblems(readdirSync(dir).sort()).map((p) => `${bucket}/${skill}: ${p}`));
    }
  }
  assert.deepEqual(problems, []);
});
