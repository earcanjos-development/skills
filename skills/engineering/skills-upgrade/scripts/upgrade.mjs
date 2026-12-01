#!/usr/bin/env node
// Upgrade this repo's earcanjos skills (earcanjos-skills-upgrade). Installed
// from earcanjos-development/skills: change it there, not here.
//
//   upgrade.mjs                 every earcanjos skill to the latest main
//   upgrade.mjs <version>       to that release, pinned (0.10.0, v0.10.0, @0.10.0)
//   upgrade.mjs main            to the latest main, even across breaking changes
//   upgrade.mjs check [target]  show the plan, change nothing
//
// A breaking change (a commit title with "!" before the colon, or a
// "BREAKING CHANGE:" line) in a skill this repo uses stops a plain upgrade:
// naming the target is the confirmation. After installing, it runs each new
// migration the skills ship (<skill>/migrations/NNNN-<slug>.mjs) once, and
// records it in .agents/skills-migrations.json. Node stdlib only; reads the
// GitHub API (GITHUB_TOKEN or GH_TOKEN when set).
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

export const SOURCE = "earcanjos-development/skills";
export const STATE = ".agents/skills-migrations.json";
export const SKILLS_DIR = ".agents/skills";
const MIGRATION_RE = /^\d{4}-[a-z0-9-]+\.mjs$/;

// --- pure decisions ---------------------------------------------------------

/** "" -> latest main (not explicit); "main" -> main (explicit); a version -> its tag. */
export function parseTarget(arg) {
  const word = String(arg ?? "").trim();
  if (!word) return { ref: "main", tag: null, explicit: false };
  if (word === "main") return { ref: "main", tag: null, explicit: true };
  const m = /^[@v]?(\d+\.\d+\.\d+)$/.exec(word);
  if (!m) throw new Error(`target must be a version (0.10.0, v0.10.0, @0.10.0) or "main", got "${word}"`);
  return { ref: `v${m[1]}`, tag: `v${m[1]}`, explicit: true };
}

export function isBreaking(message) {
  const [title, ...body] = String(message).split("\n");
  return /^[a-z]+(\([^)]*\))?!:/.test(title) || body.some((l) => /^BREAKING[ -]CHANGE:/.test(l));
}

/** The lock's entries from our source: {name (as installed), skill, dir, commit, ref}. */
export function ourSkills(lock) {
  return Object.entries(lock.skills ?? {})
    .filter(([, s]) => s.source === SOURCE)
    .map(([name, s]) => ({ name, skill: s.skillName, dir: dirname(s.skillPath), commit: s.commit, ref: s.ref ?? null }));
}

export function touches(files, skills) {
  return skills.filter((s) => files.some((f) => f.startsWith(`${s.dir}/`)));
}

/** Migrations not yet applied, in order: [{skill, file, key}]. */
export function pendingMigrations(available, applied) {
  return available
    .filter((m) => MIGRATION_RE.test(m.file) && !applied[m.key])
    .sort((a, b) => a.skill.localeCompare(b.skill) || a.file.localeCompare(b.file));
}

export function verdict({ target, breaking }) {
  if (breaking.length && !target.explicit) return "stop";
  return "go";
}

// --- GitHub -----------------------------------------------------------------

async function api(path) {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  const res = await fetch(`https://api.github.com/repos/${SOURCE}${path}`, {
    headers: { accept: "application/vnd.github+json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub ${path}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

export const github = {
  async compare(base, head) {
    const c = await api(`/compare/${base}...${head}`);
    if (!c) throw new Error(`cannot compare ${base}...${head} (unknown version?)`);
    return { head: c.commits.at(-1)?.sha ?? base, commits: c.commits.map((x) => ({ sha: x.sha, message: x.commit.message })) };
  },
  async files(sha) {
    return ((await api(`/commits/${sha}`))?.files ?? []).map((f) => f.filename);
  },
  async migrations(dir, ref) {
    const list = await api(`/contents/${dir}/migrations?ref=${encodeURIComponent(ref)}`);
    return Array.isArray(list) ? list.map((f) => f.name) : [];
  },
};

// --- plan and run -----------------------------------------------------------

export async function plan(lock, arg, gh = github) {
  const target = parseTarget(arg);
  const skills = ourSkills(lock);
  if (!skills.length) throw new Error(`no skills from ${SOURCE} in skills-lock.json`);
  const bases = [...new Set(skills.map((s) => s.commit))];
  const seen = new Map();
  for (const base of bases) for (const c of (await gh.compare(base, target.ref)).commits) seen.set(c.sha, c);
  const commits = [...seen.values()];
  const breaking = [];
  for (const c of commits.filter((x) => isBreaking(x.message))) {
    const hit = touches(await gh.files(c.sha), skills);
    if (hit.length) breaking.push({ title: c.message.split("\n")[0], sha: c.sha.slice(0, 7), skills: hit.map((s) => s.name) });
  }
  return { target, skills, commits: commits.length, breaking, verdict: verdict({ target, breaking }) };
}

function readJson(file, fallback) {
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback;
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: "inherit", env: { ...process.env, DISABLE_TELEMETRY: "1" } });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed (${r.status})`);
}

export function installArgs(s, target, agents) {
  const source = target.tag ? `${SOURCE}#${target.tag}` : SOURCE;
  return ["skills", "add", source, "--skill", s.skill, "--rename", s.name, ...(agents ? ["--agent", ...agents.split(/\s+/)] : []), "-y"];
}

export function localMigrations(skills, root = ".") {
  return skills.flatMap((s) => {
    const dir = join(root, SKILLS_DIR, s.name, "migrations");
    if (!existsSync(dir)) return [];
    return readdirSync(dir).map((file) => ({ skill: s.skill, name: s.name, file, key: `${s.skill}/${file}`, path: join(dir, file) }));
  });
}

function describe(p) {
  const to = p.target.tag ?? "latest main";
  const lines = [`skills-upgrade: ${p.skills.length} skill(s) to ${to}, ${p.commits} commit(s) since the installed ones.`];
  for (const b of p.breaking) lines.push(`  BREAKING ${b.sha} ${b.title} (${b.skills.join(", ")})`);
  return lines.join("\n");
}

async function main([first, second]) {
  const lock = readJson("skills-lock.json", null);
  if (!lock) throw new Error("no skills-lock.json here; run from the repo root");
  const checkOnly = first === "check";
  const p = await plan(lock, checkOnly ? second : first);
  console.log(describe(p));
  if (checkOnly) {
    const avail = [];
    for (const s of p.skills) for (const file of await github.migrations(s.dir, p.target.ref)) avail.push({ skill: s.skill, file, key: `${s.skill}/${file}` });
    const pending = pendingMigrations(avail, readJson(STATE, {}));
    console.log(pending.length ? `migrations to run: ${pending.map((m) => m.key).join(", ")}` : "no migrations to run");
    if (p.verdict === "stop") console.log("a plain upgrade would stop at the breaking change(s) above");
    return 0;
  }
  if (p.verdict === "stop") {
    console.error("\nBreaking change(s) above. Read them, then name the target to take them:");
    console.error("  npm run skills:upgrade main      (or a version, e.g. npm run skills:upgrade 0.10.0)");
    return 1;
  }
  const agents = readJson("package.json", {}).config?.skillAgents ?? "";
  for (const s of p.skills) run("npx", installArgs(s, p.target, agents));
  const applied = readJson(STATE, {});
  const after = ourSkills(readJson("skills-lock.json", lock));
  for (const m of pendingMigrations(localMigrations(after), applied)) {
    console.log(`skills-upgrade: migration ${m.key}`);
    run("node", [m.path]);
    applied[m.key] = new Date().toISOString().slice(0, 10);
    writeFileSync(STATE, `${JSON.stringify(applied, null, 2)}\n`);
  }
  console.log("skills-upgrade: done. Review the diff (skills-lock.json, .agents/), run the gates, open a PR.");
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (err) => {
      console.error(`skills-upgrade: ${err.message}`);
      process.exit(1);
    },
  );
}
