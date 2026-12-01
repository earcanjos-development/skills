#!/usr/bin/env node
// Session start: which handoffs are open, which should be closed, and what was done last.
//   node scripts/resume.mjs [--commits N]
// A handoff's state is the `status:` line in its own frontmatter (open or
// closed), read with merge-safe-records' records.mjs; a handoff without one is
// listed as NO STATUS and should get one (records.mjs close, or status: "open").
// An open handoff whose PRs are all merged is flagged "close?". Stdlib only;
// `gh` is optional (PR state is skipped without it).
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readHandoff } from "../skills/documentation/merge-safe-records/scripts/records.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "docs", "handoffs");
const argv = process.argv.slice(2);
const commits = Number(argv[argv.indexOf("--commits") + 1]) || 8;
const run = (cmd, args) => {
  try { return execFileSync(cmd, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return null; }
};
const short = (text, n = 160) => (text.length > n ? `${text.slice(0, n - 3).trimEnd()}...` : text);

const thisRepo = run("gh", ["repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner"]);
const known = [thisRepo, ...JSON.parse(readFileSync(join(root, "sources", "consumers.json"), "utf8")).consumers.map((c) => c.repo)].filter(Boolean);
const repoFor = (name) => known.find((r) => r.split("/")[1] === name) ?? null;

const handoffs = readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.md$/.test(f)).sort().reverse().map((file) => {
  const text = readFileSync(join(dir, file), "utf8");
  const h = readHandoff(join(dir, file));
  // PR refs: "#12" (this repo), "<repo>#12" or "<owner>/<repo>#12" (repos in sources/consumers.json).
  const prs = [...text.matchAll(/(?:^|[\s(`])(?:([\w.-]+\/)?([\w.-]+))?#(\d+)\b/g)]
    .map((m) => ({ repo: m[2] ? repoFor(m[2]) : thisRepo, number: m[3] })).filter((r) => r.repo);
  const state = ["open", "closed"].includes(h.status) ? h.status : "nostatus";
  return { file, state, note: h.note || "closed", title: h.title, summary: h.summary || (text.match(/^resume_focus:\s*"?(.*?)"?\s*$/m)?.[1] ?? ""), prs };
});

const repo = thisRepo;
const prCache = new Map();
function pr({ repo: r, number }) {
  const key = `${r}#${number}`;
  if (!prCache.has(key)) {
    const out = run("gh", ["api", `repos/${r}/pulls/${number}`, "--jq", "{state: (if .merged_at then \"MERGED\" else .state end), title}"]);
    prCache.set(key, out ? JSON.parse(out) : null);
  }
  return prCache.get(key);
}
const openList = repo ? run("gh", ["pr", "list", "--state", "open", "--json", "number,title"]) : null;

const group = (state) => handoffs.filter((h) => h.state === state);
const open = group("open"), nostatus = group("nostatus"), closed = group("closed");

console.log(`# Session start: ${repo ?? "skills"} (${new Date().toISOString().slice(0, 16)}Z)\n`);
console.log("## Open handoffs (pick one, or ask the operator)");
if (!open.length) console.log("- none");
for (const h of open) {
  const mentioned = h.prs.map(pr).filter(Boolean);
  const allMerged = mentioned.length && mentioned.every((p) => p.state === "MERGED");
  const waiting = h.prs.filter((r) => pr(r)?.state === "open").map((r) => `${r.repo === thisRepo ? "" : r.repo.split("/")[1]}#${r.number}`);
  console.log(`- ${h.file}${allMerged ? "  [close? every PR it names is merged]" : ""}`);
  console.log(`  ${short(h.summary || h.title)}`);
  if (waiting.length) console.log(`  waiting on open PRs: ${[...new Set(waiting)].join(", ")}`);
}
if (nostatus.length) {
  console.log("\n## No status in the frontmatter (add status: \"open\" or run records.mjs close)");
  for (const h of nostatus) console.log(`- ${h.file}: ${short(h.title)}`);
}
console.log(`\n## Closed (${closed.length}, evidence only)`);
for (const h of closed.slice(0, 5)) console.log(`- ${h.file}: ${short(h.note, 110)}`);

console.log("\n## Open PRs");
const openPrs = openList ? JSON.parse(openList) : [];
console.log(openPrs.length ? openPrs.map((p) => `- #${p.number} ${p.title}`).join("\n") : repo ? "- none" : "- (gh not available)");

console.log("\n## Last things done (main)");
// A merge commit's subject is "Merge pull request #N ..."; its first body line is the PR title.
const log = run("git", ["log", "--first-parent", `-${commits}`, "--format=%ad%x1f%s%x1f%b%x1e", "--date=short", "main"]);
for (const rec of (log ?? "").split("\x1e").map((r) => r.trim()).filter(Boolean)) {
  const [date, subject, body] = rec.split("\x1f");
  const pr = subject.match(/^Merge pull request (#\d+)/)?.[1];
  console.log(`- ${date} ${pr ? `${pr} ${body.split("\n")[0]}` : subject}`);
}
if (log === null) console.log("- (git log failed)");
const branch = run("git", ["branch", "--show-current"]);
const dirty = run("git", ["status", "--short"]);
console.log(`\nBranch: ${branch}${dirty ? ` (uncommitted: ${dirty.split("\n").length} files)` : ", clean"}`);
