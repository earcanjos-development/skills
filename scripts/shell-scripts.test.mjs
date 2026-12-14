// node --test: smoke tests for scripts/list-skills.sh and scripts/link-skills.sh.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const plugin = JSON.parse(readFileSync(join(repo, ".claude-plugin", "plugin.json"), "utf8"));
const run = (script, env = {}) =>
  spawnSync("bash", [join(repo, "scripts", script)], { cwd: repo, encoding: "utf8", env: { ...process.env, ...env } });

test("list-skills.sh lists every SKILL.md", () => {
  const r = run("list-skills.sh");
  assert.equal(r.status, 0, r.stderr);
  const rows = r.stdout.trim().split("\n");
  assert.ok(rows.length > 0);
  assert.ok(rows.includes("skills/engineering/human-commit/SKILL.md"));
  assert.ok(rows.every((p) => p.endsWith("SKILL.md") && !p.includes("node_modules")));
});

test("link-skills.sh links the plugin skills into a temporary HOME as earcanjos-<name>", () => {
  const home = mkdtempSync(join(tmpdir(), "link-skills-"));
  assert.ok(home.startsWith(tmpdir()), "never run without a temporary HOME");
  try {
    const r = run("link-skills.sh", { HOME: home });
    assert.equal(r.status, 0, r.stderr);
    for (const rel of plugin.skills) {
      const expected = join(repo, rel.replace(/^\.\//, ""));
      const name = `earcanjos-${expected.split("/").pop()}`;
      for (const base of [".claude/skills", ".agents/skills"]) {
        const link = join(home, base, name);
        assert.ok(lstatSync(link).isSymbolicLink(), link);
        assert.equal(realpathSync(readlinkSync(link)), realpathSync(expected));
      }
    }
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("link-skills.sh refuses a destination symlinked into the repo", () => {
  const home = mkdtempSync(join(tmpdir(), "link-skills-"));
  assert.ok(home.startsWith(tmpdir()), "never run without a temporary HOME");
  try {
    mkdirSync(join(home, ".claude"), { recursive: true });
    symlinkSync(join(repo, "docs"), join(home, ".claude", "skills"));
    const r = run("link-skills.sh", { HOME: home });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /symlink into this repo/);
    assert.ok(!existsSync(join(home, ".agents", "skills")), "stops before writing the other destination");
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
