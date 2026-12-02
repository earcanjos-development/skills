// node --test: migration 0001 (deploy-on-release Environments).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { migrate } from "./0001-environments.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const template = readFileSync(join(here, "../templates/deploy-workers.yml"), "utf8");

test("the template already has the change; the migration is a no-op there", () => {
  assert.equal(migrate(template)[1], "done");
});

test("an unmigrated copy gets both edits, and a second run changes nothing", () => {
  const old = template
    .replace(/    # One GitHub Environment[\s\S]*?url: \$\{\{ steps\.result\.outputs\.url \}\}\n/, "")
    .replace("      - id: result\n        if: always()", "      - if: always()");
  assert.ok(!old.includes("environment:"), "fixture is the old shape");
  const [once, s1] = migrate(old);
  assert.equal(s1, "changed");
  assert.equal(once, template);
  assert.deepEqual(migrate(once), [once, "done"]);
});

test("a hand-edited file is left alone and reported", () => {
  assert.equal(migrate("name: something else\n")[1], "manual");
});

test("cli: runs in the repo root, twice", () => {
  const root = mkdtempSync(join(tmpdir(), "mig-"));
  mkdirSync(join(root, ".github/workflows"), { recursive: true });
  const old = template
    .replace(/    # One GitHub Environment[\s\S]*?url: \$\{\{ steps\.result\.outputs\.url \}\}\n/, "")
    .replace("      - id: result\n        if: always()", "      - if: always()");
  writeFileSync(join(root, ".github/workflows/deploy-workers.yml"), old);
  const run = () => execFileSync("node", [join(here, "0001-environments.mjs")], { cwd: root, encoding: "utf8" });
  assert.match(run(), /changed/);
  assert.match(run(), /done/);
  assert.equal(readFileSync(join(root, ".github/workflows/deploy-workers.yml"), "utf8"), template);
});
