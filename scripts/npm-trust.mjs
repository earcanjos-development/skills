#!/usr/bin/env node
// npm trusted publishing for every package in sources/npm-packages.json.
//
//   node scripts/npm-trust.mjs                 show what is set and what is missing
//   node scripts/npm-trust.mjs --apply         set up the missing ones
//   node scripts/npm-trust.mjs --repo <o/r>    only that repo's packages
//   node scripts/npm-trust.mjs --file <json>   another list
//
// Per package: not on npm yet -> publish it once first (trust needs an
// existing package); no trusted publisher -> set it (--apply); the same one
// -> ok; a different one -> reported, never changed (npm allows one per
// package: revoke it by hand first). Runs in your terminal, logged in to npm
// (npm login). npm asks for 2FA even to read the settings: the script prints
// npm's link and waits; approve it in the browser and tick "skip 2FA for 5
// minutes", which covers dozens of packages. npm >= 11.15. Stdlib only.
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DEFAULT_FILE = join(dirname(fileURLToPath(import.meta.url)), "..", "sources", "npm-packages.json");

/** [{pkg, repo, workflow, environment}] from the JSON, optionally one repo only. */
export function targets(config, repo = null) {
  const out = [];
  for (const p of config.publishers ?? []) {
    for (const key of ["repo", "workflow"]) if (!p[key]) throw new Error(`publisher without "${key}": ${JSON.stringify(p)}`);
    if (!/\.ya?ml$/.test(p.workflow)) throw new Error(`workflow must be a file name ending in .yml: ${p.workflow}`);
    if (repo && p.repo !== repo) continue;
    for (const pkg of p.packages ?? []) out.push({ pkg, repo: p.repo, workflow: p.workflow, environment: p.environment ?? null });
  }
  const seen = new Set();
  for (const t of out) {
    if (seen.has(t.pkg)) throw new Error(`${t.pkg} is listed twice; npm allows one trusted publisher per package`);
    seen.add(t.pkg);
  }
  return out;
}

/**
 * The trusted publishers in `npm trust list --json` output, as
 * [{repo, workflow, environment}]. The output shape is not documented, so
 * this looks for the fields by name at any depth; null when it cannot tell.
 */
export function parseList(text) {
  const raw = String(text ?? "").trim();
  if (!raw) return [];
  let data;
  try { data = JSON.parse(raw); } catch { return null; }
  if (data && !Array.isArray(data) && data.error) return null;
  // npm 11.19 prints one object for one publisher, {id, type, file,
  // repository, environment, permissions: [...]}; a list or a wrapper object
  // is accepted too. Only arrays of objects count as lists, never permissions.
  const isList = (v) => Array.isArray(v) && v.every((x) => x && typeof x === "object");
  const items = isList(data) ? data
    : data && typeof data === "object" && !Array.isArray(data) && Object.keys(data).length
      ? (Object.values(data).find((v) => isList(v) && v.length) ?? [data])
      : [];
  const pick = (obj, re) => {
    for (const [k, v] of Object.entries(obj ?? {})) {
      if (typeof v === "string" && re.test(k)) return v;
      if (v && typeof v === "object") { const hit = pick(v, re); if (hit) return hit; }
    }
    return null;
  };
  const found = items.map((it) => ({
    repo: pick(it, /^repo(sitory)?$/i),
    workflow: pick(it, /^(file|workflow|workflow_?file)$/i),
    environment: pick(it, /^env(ironment)?$/i),
  }));
  return found.every((f) => f.repo && f.workflow) ? found : null;
}

export function same(want, have) {
  const base = (f) => String(f).split("/").pop();
  return have.repo.toLowerCase() === want.repo.toLowerCase()
    && base(have.workflow) === want.workflow
    && (have.environment ?? null) === (want.environment ?? null);
}

/** One of: missing-package, unknown, set (to create), ok, mismatch. */
export function decide(want, { exists, list }) {
  if (!exists) return { state: "missing-package" };
  if (list === null) return { state: "unknown" };
  if (!list.length) return { state: "set" };
  if (list.some((h) => same(want, h))) return { state: "ok" };
  return { state: "mismatch", have: list };
}

export function trustArgs(t) {
  return ["trust", "github", t.pkg, "--repo", t.repo, "--file", t.workflow, ...(t.environment ? ["--env", t.environment] : []), "--allow-publish", "--yes"];
}

function npm(args, inherit = false) {
  const r = spawnSync("npm", args, { encoding: "utf8", stdio: inherit ? "inherit" : ["ignore", "pipe", "pipe"] });
  return { ok: r.status === 0, out: r.stdout ?? "", err: r.stderr ?? "" };
}

/** npm's 2FA link when the output is an EOTP error, else null. */
export function otpUrl(text) {
  if (!/EOTP|one-time password/i.test(text)) return null;
  return /https:\/\/www\.npmjs\.com\/auth\/cli\/[\w-]+/.exec(text)?.[0] ?? "the link npm printed";
}

export class NeedsOtp extends Error {
  constructor(url) { super(`npm asks for 2FA: ${url}`); this.url = url; }
}

export const registry = {
  exists: (pkg) => npm(["view", pkg, "name"]).ok,
  list: (pkg) => {
    const r = npm(["trust", "list", pkg, "--json"]);
    const url = r.ok ? null : otpUrl(r.out + r.err);
    if (url) throw new NeedsOtp(url);
    if (!r.ok && /E401|E403|logged in/i.test(r.out + r.err)) throw new Error("not logged in to npm with publish rights: run npm login");
    return r.ok ? parseList(r.out) : null;
  },
  create: (t) => npm(trustArgs(t), true).ok,
};

async function waitForApproval(url) {
  if (!process.stdin.isTTY) throw new Error(`npm asks for 2FA. Run this in your own terminal: it shows npm's link and waits (${url})`);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  await rl.question(`\nnpm asks for 2FA. Open ${url}, approve it, and tick "skip 2FA for the next 5 minutes". Then press Enter. `);
  rl.close();
}

/** reg.list with one 2FA round trip: wait for the approval, then try again. */
async function listWith2fa(reg, pkg, approve) {
  try { return reg.list(pkg); } catch (err) {
    if (!(err instanceof NeedsOtp)) throw err;
    await approve(err.url);
    return reg.list(pkg);
  }
}

export async function run(list, { apply = false, reg = registry, log = console.log, pause = () => new Promise((r) => setTimeout(r, 2000)), approve = waitForApproval } = {}) {
  let problems = 0;
  let changed = 0;
  for (const t of list) {
    const d = decide(t, { exists: reg.exists(t.pkg), list: null });
    const v = d.state === "missing-package" ? d : decide(t, { exists: true, list: await listWith2fa(reg, t.pkg, approve) });
    const where = `${t.repo} ${t.workflow}${t.environment ? ` env ${t.environment}` : ""}`;
    if (v.state === "ok") log(`ok          ${t.pkg} (${where})`);
    else if (v.state === "missing-package") { log(`not on npm  ${t.pkg}: publish it once (token or by hand), then run this again`); problems++; }
    else if (v.state === "unknown") { log(`unknown     ${t.pkg}: could not read its trusted publisher; check with npm trust list ${t.pkg}`); problems++; }
    else if (v.state === "mismatch") {
      log(`mismatch    ${t.pkg}: npm has ${v.have.map((h) => `${h.repo} ${h.workflow}${h.environment ? ` env ${h.environment}` : ""}`).join(", ")}, want ${where}. Not changed: npm trust list ${t.pkg}, then npm trust revoke ${t.pkg} --id <id>, then run this again`);
      problems++;
    } else if (!apply) { log(`to set      ${t.pkg} -> ${where}`); problems++; }
    else {
      if (changed++) await pause(); // npm asks for 2s between calls in bulk
      if (reg.create(t)) log(`set         ${t.pkg} -> ${where}`);
      else { log(`failed      ${t.pkg}: npm ${trustArgs(t).join(" ")}`); problems++; }
    }
  }
  log(`${problems} problem(s)${!apply && problems ? " (--apply sets the missing ones)" : ""}`);
  if (apply && changed) log("npm expires a new trusted publisher that has not published within 2 days: merge the release PR soon.");
  return problems ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
  try {
    const config = JSON.parse(readFileSync(opt("--file") ?? DEFAULT_FILE, "utf8"));
    process.exitCode = await run(targets(config, opt("--repo")), { apply: args.includes("--apply") });
  } catch (err) {
    console.error(`npm-trust: ${err.message}`);
    process.exitCode = 2;
  }
}
