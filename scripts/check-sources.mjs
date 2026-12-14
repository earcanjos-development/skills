#!/usr/bin/env node
// Which of our repos use which skill, and whose pins are out of date.
//
//   node scripts/check-sources.mjs                 latest commit and tag per source
//   node scripts/check-sources.mjs --all           + every consumer lock (sources/consumers.json)
//   node scripts/check-sources.mjs --used-by <skill>   repos that pin it (upstream name or installed name)
//   node scripts/check-sources.mjs --lock <file>   + a local lock (repeatable; e.g. an unmerged branch)
//
// With --all it also checks what we pin here for every consumer (ADR 0007): a
// tool version (`pin` on a tool source, read from the package.json that the
// consumer's entry keyed by the source id names, e.g. `openspec`, `fallow`)
// and upstream schemas (`schemas[].pin` on a source, compared as git trees).
//
// "Out of date" compares the skill folder's git tree at the pinned commit with
// the one at upstream HEAD, so a new commit that does not touch the skill is not
// reported. Each lock also prints its pin lag: how many commits behind the goal
// the pin is and how many files under skills/ changed between the two (the
// commit count comes from the GitHub compare API and degrades to the file count).
// Needs `git` and an authenticated `gh` (private repos). Exit 1 when a
// pin is out of date, unpinned or unprefixed. Stdlib only.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (...p) => JSON.parse(readFileSync(join(root, ...p), "utf8"));
const { sources } = readJson("sources", "sources.json");
const { consumers } = readJson("sources", "consumers.json");

const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const gh = (path) => JSON.parse(run("gh", ["api", path]));
const remote = (repo, ...args) =>
  run("git", ["ls-remote", ...args, `https://github.com/${repo}`]).trim().split("\n").filter(Boolean).map((l) => l.split("\t"));

// tagPrefix: release tags look like <tagPrefix><semver> (default "v"; a monorepo sets its own).
function latest(repo, tagPrefix = "v") {
  const head = remote(repo).find(([, ref]) => ref === "HEAD")?.[0] ?? "";
  const hit = remote(repo, "--tags", "--refs", "--sort=-v:refname")
    .map(([sha, ref]) => [sha, ref.replace("refs/tags/", "")]).find(([, t]) => t.startsWith(tagPrefix));
  return { head, tag: hit?.[1] ?? "-", tagSha: hit?.[0] ?? "" };
}

const trees = new Map();
function treeMap(repo, commit) {
  const key = `${repo}@${commit}`;
  // Two tries; a failure is "unknown", never "out of date" (a cached null
  // once marked every skill at that commit stale).
  for (let i = 0; i < 2 && !trees.has(key); i++) {
    try { trees.set(key, new Map(gh(`repos/${repo}/git/trees/${commit}?recursive=1`).tree.map((e) => [e.path, e]))); }
    catch { /* retry */ }
  }
  return trees.get(key);
}
function treeSha(repo, commit, dir) {
  const tree = treeMap(repo, commit);
  return tree === undefined ? undefined : (tree.get(dir)?.sha ?? null);
}

const compared = new Map();
function commitsBehind(repo, base, head) {
  const key = `${repo}@${base}...${head}`;
  if (!compared.has(key)) {
    try {
      const out = run("gh", ["api", `repos/${repo}/compare/${base}...${head}`, "--jq", ".ahead_by"]).trim();
      compared.set(key, /^\d+$/.test(out) ? Number(out) : null);
    } catch { compared.set(key, null); }
  }
  return compared.get(key);
}

function skillBlobs(tree) {
  return tree && new Map([...tree].filter(([path, e]) => e.type === "blob" && path.startsWith("skills/")).map(([path, e]) => [path, e.sha]));
}

function skillFilesChanged(repo, base, head) {
  const a = skillBlobs(treeMap(repo, base));
  const b = skillBlobs(treeMap(repo, head));
  if (!a || !b) return null;
  const paths = new Set([...a.keys(), ...b.keys()]);
  return [...paths].filter((path) => a.get(path) !== b.get(path)).length;
}

function remoteLock(repo, path) {
  try { return JSON.parse(Buffer.from(gh(`repos/${repo}/contents/${path}`).content, "base64").toString("utf8")); }
  catch { return null; }
}
const remoteJson = remoteLock;

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const values = (name) => argv.flatMap((a, i) => (a === name ? [argv[i + 1]] : []));
const usedBy = values("--used-by")[0];
const locks = values("--lock").map((p) => ({ label: p, lock: JSON.parse(readFileSync(p, "utf8")) }));
if (flag("--all") || usedBy) {
  for (const c of consumers) {
    const lock = remoteLock(c.repo, c.lock);
    if (lock) locks.push({ label: `${c.repo}:${c.lock}`, lock });
    else console.log(`no lock        ${c.repo}:${c.lock} (not on the default branch yet, or no access)`);
  }
}

const byRepo = new Map(sources.map((s) => [s.repo.toLowerCase(), { ...s, ...latest(s.repo, s.tagPrefix) }]));
if (!usedBy) for (const s of byRepo.values())
  console.log(`${s.id.padEnd(22)} ${s.repo.padEnd(42)} head ${s.head.slice(0, 10)}  tag ${s.tag}  (${s.kinds.join(", ")})`);

let problems = 0;
for (const { label, lock } of locks) {
  const lagGroups = new Map();
  for (const [name, e] of Object.entries(lock.skills ?? {})) {
    const upstreamName = e.skillName ?? name;
    if (usedBy && usedBy !== upstreamName && usedBy !== name) continue;
    const src = byRepo.get(String(e.source).toLowerCase());
    const at = `${label}: ${name}`;
    if (!src) { console.log(`unknown source ${at} from ${e.source} (add it to sources/sources.json)`); continue; }
    if (src.prefix && !name.startsWith(`${src.prefix}-`)) { console.log(`no prefix      ${at} (expected ${src.prefix}-${upstreamName})`); problems++; }
    if (!e.commit) { console.log(`no pin         ${at} (lock has no commit; reinstall to pin)`); problems++; continue; }
    const dir = posix.dirname(e.skillPath ?? "");
    // A lock entry pinned to a release (ref vX.Y.Z, skills-upgrade) is compared
    // with the latest release; the rest with upstream HEAD.
    const release = /^v\d+\.\d+\.\d+$/.test(e.ref ?? "") && src.tagSha;
    const goal = release ? src.tagSha : src.head;
    const goalName = release ? src.tag : "HEAD";
    const lagKey = `${src.repo}@${e.commit}..${goal}`;
    if (!lagGroups.has(lagKey)) lagGroups.set(lagKey, { label, repo: src.repo, commit: e.commit, goal });
    const pinned = treeSha(src.repo, e.commit, dir);
    const now = treeSha(src.repo, goal, dir);
    const where = release ? `${e.ref}` : e.commit.slice(0, 10);
    if (pinned === undefined || now === undefined) { console.log(`cannot check   ${at} (GitHub API failed; run again)`); problems++; continue; }
    if (pinned && now && pinned === now) { if (usedBy) console.log(`up to date     ${at} at ${where}`); continue; }
    if (!now) console.log(`gone upstream  ${at} (${dir} not at ${src.repo} ${goalName})`);
    else console.log(`out of date    ${at} at ${where}, upstream ${goalName} ${goal.slice(0, 10)} changed ${dir}`);
    problems++;
  }
  for (const g of lagGroups.values()) {
    const behind = g.commit === g.goal ? 0 : commitsBehind(g.repo, g.commit, g.goal);
    const changed = skillFilesChanged(g.repo, g.commit, g.goal);
    const bits = [];
    if (behind !== null) bits.push(`${behind} commits behind`);
    if (changed !== null) bits.push(`${changed} skill file${changed === 1 ? "" : "s"} changed`);
    if (bits.length) console.log(`pin lag        ${g.label}: ${g.repo} ${bits.join(", ")}`);
  }
}
// Tool versions and schemas we pin here, per consumer (ADR 0007).
if (flag("--all")) {
  const tools = sources.filter((s) => s.tool && s.pin);
  const schemas = sources.flatMap((s) => (s.schemas ?? []).map((sc) => ({ ...sc, repo: s.repo })));
  for (const c of consumers) {
    // Each tool is checked where the consumer's entry keyed by the source id
    // (`openspec`, `fallow`) names its package.json.
    for (const t of tools) {
      const file = c[t.id]?.package;
      if (!file) continue;
      const pkg = remoteJson(c.repo, file);
      const have = pkg?.devDependencies?.[t.tool] ?? pkg?.dependencies?.[t.tool];
      if (have === undefined) { console.log(`tool missing   ${c.repo}:${file}: no ${t.tool} (pinned here ${t.pin})`); problems++; continue; }
      if (have !== t.pin) { console.log(`tool drift     ${c.repo}:${file}: ${t.tool} ${have} (pinned here ${t.pin})`); problems++; }
    }
    for (const [id, path] of Object.entries(c.openspec?.schemas ?? {})) {
      const sc = schemas.find((x) => x.id === id);
      if (!sc) { console.log(`unknown schema ${c.repo}: ${id} (add it to a source in sources/sources.json)`); continue; }
      const want = treeSha(sc.repo, sc.pin, sc.path);
      const have = treeSha(c.repo, "HEAD", path);
      if (want && have && want === have) continue;
      console.log(`schema drift   ${c.repo}:${path} differs from ${sc.repo}:${sc.path} at ${sc.pin}`);
      problems++;
    }
  }
  for (const t of tools) {
    const s = byRepo.get(t.repo.toLowerCase());
    if (s && s.tag !== "-" && s.tag.replace(/^v/, "") !== t.pin) console.log(`newer tool     ${t.tool} ${s.tag} upstream, pinned here ${t.pin}`);
  }
}
if (locks.length) console.log(`${problems} problem(s)`);
process.exit(problems ? 1 : 0);
