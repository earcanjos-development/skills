#!/usr/bin/env node
// Latest upstream per source in sources/sources.json, and which project pins are behind.
//   node scripts/check-sources.mjs [--lock <path/to/skills-lock.json> ...]
// Stdlib only; uses `git ls-remote` (no GitHub token needed). Exit 1 when a pin is behind.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { sources } = JSON.parse(readFileSync(join(root, "sources", "sources.json"), "utf8"));

const remote = (repo, ...args) =>
  execFileSync("git", ["ls-remote", ...args, `https://github.com/${repo}`], { encoding: "utf8" })
    .trim().split("\n").filter(Boolean).map((line) => line.split("\t"));

// tagPrefix: release tags look like <tagPrefix><semver> (default "v"; a monorepo sets its own).
function latest(repo, tagPrefix = "v") {
  const head = remote(repo).find(([, ref]) => ref === "HEAD")?.[0] ?? "";
  const tags = remote(repo, "--tags", "--refs", "--sort=-v:refname")
    .map(([, ref]) => ref.replace("refs/tags/", ""))
    .filter((tag) => tag.startsWith(tagPrefix));
  return { head, tag: tags[0] ?? "-" };
}

const locks = [];
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) if (argv[i] === "--lock") locks.push(argv[++i]);

const byRepo = new Map(sources.map((s) => [s.repo.toLowerCase(), { ...s, ...latest(s.repo, s.tagPrefix) }]));
for (const s of byRepo.values()) console.log(`${s.id.padEnd(22)} ${s.repo.padEnd(42)} head ${s.head.slice(0, 10)}  tag ${s.tag}  (${s.kinds.join(", ")})`);

let behind = 0;
for (const path of locks) {
  const { skills = {} } = JSON.parse(readFileSync(path, "utf8"));
  for (const [name, entry] of Object.entries(skills)) {
    const src = byRepo.get(String(entry.source).toLowerCase());
    const pin = entry.commit ?? "";
    if (!src) { console.log(`unknown source  ${path}: ${name} from ${entry.source} (add it to sources/sources.json)`); continue; }
    if (src.prefix && !name.startsWith(`${src.prefix}-`)) console.log(`no prefix      ${path}: ${name} (expected ${src.prefix}-${entry.skillName ?? name})`);
    if (!pin) { console.log(`no pin         ${path}: ${name} (lock has no commit; reinstall to pin)`); behind++; continue; }
    if (pin !== src.head) { console.log(`behind         ${path}: ${name} at ${pin.slice(0, 10)}, upstream ${src.head.slice(0, 10)}`); behind++; }
  }
}
if (locks.length) console.log(`${behind} pin(s) behind or unpinned`);
process.exit(behind ? 1 : 0);
