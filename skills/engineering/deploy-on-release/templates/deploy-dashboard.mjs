#!/usr/bin/env node
// Deploy dashboard for Cloudflare Workers (earcanjos-deploy-on-release).
// Vendored from earcanjos-development/skills: change it there, not here.
//
// Targets are every wrangler.jsonc / wrangler.<id>.jsonc at the repo root
// ("default" for wrangler.jsonc), so adding or removing a Worker config adds
// or removes its row. Node stdlib only.
//
//   plan                       choose what to deploy (issue ticks or input), queue it
//   result <id> <log> <status> record one deploy from the wrangler log
//   render                     rewrite the dashboard issue from the results
//
// Env: GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_EVENT_NAME, GITHUB_EVENT_PATH,
// GITHUB_OUTPUT, GITHUB_SERVER_URL, GITHUB_RUN_ID, GITHUB_SHA, INPUT_TARGETS.
// DRY_RUN=1 prints the issue body instead of calling the GitHub API.
import { appendFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const LABEL = "deploy-dashboard";
const TITLE = "Deploy dashboard";
const STATE_RE = /<!-- deploy-state (\{[\s\S]*?\}) -->/;
const TICK_RE = /^\s*- \[[xX]\] <!-- target:([a-z0-9-]+) -->/gm;
const ID_RE = /^[a-z0-9-]+$/;
const env = process.env;
const dry = env.DRY_RUN === "1";

export function stripJsonc(text) {
  let out = "";
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      out += c;
      if (c === "\\") out += text[++i] ?? "";
      else if (c === '"') inString = false;
    } else if (c === '"') {
      inString = true;
      out += c;
    } else if (c === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      out += "\n";
    } else if (c === "/" && text[i + 1] === "*") {
      i = text.indexOf("*/", i + 2);
      if (i < 0) break;
      i++;
    } else out += c;
  }
  return out.replace(/,(\s*[}\]])/g, "$1");
}

export function listTargets(dir = ".") {
  return readdirSync(dir)
    .map((file) => /^wrangler(?:\.([a-z0-9-]+))?\.jsonc?$/.exec(file))
    .filter(Boolean)
    .map((m) => {
      const config = m[0];
      const parsed = JSON.parse(stripJsonc(readFileSync(`${dir}/${config}`, "utf8")));
      return { id: m[1] ?? "default", config, worker: parsed.name ?? config };
    })
    .sort((a, b) => (a.id === "default" ? -1 : b.id === "default" ? 1 : a.id.localeCompare(b.id)));
}

// "all", or ids separated by spaces or commas. Unknown ids are an error.
export function select(request, targets) {
  const words = String(request ?? "").split(/[\s,]+/).filter(Boolean);
  if (words.includes("all")) return targets;
  const known = new Set(targets.map((t) => t.id));
  const unknown = words.filter((w) => !known.has(w));
  if (unknown.length) throw new Error(`unknown target(s): ${unknown.join(", ")}; known: ${[...known].join(", ")}`);
  return targets.filter((t) => words.includes(t.id));
}

export function ticked(body) {
  return [...String(body ?? "").matchAll(TICK_RE)].map((m) => m[1]);
}

export function readState(body) {
  const m = STATE_RE.exec(String(body ?? ""));
  if (!m) return {};
  try {
    return JSON.parse(m[1]);
  } catch {
    return {};
  }
}

// Wrangler prints the live URLs after "Deployed <name> triggers" and a
// "Current Version ID" line.
export function parseWranglerLog(text) {
  const urls = [...text.matchAll(/https:\/\/[^\s)]+/g)].map((m) => m[0]);
  const domains = [...text.matchAll(/^\s*([a-z0-9.-]+\.[a-z]{2,}) \(custom domain\)/gim)].map((m) => `https://${m[1]}`);
  const live = [...domains, ...urls.filter((u) => /\.workers\.dev\b|^https:\/\/[^/]+\/?$/.test(u) && !u.includes("dash.cloudflare.com"))];
  const version = /Current Version ID:\s*([0-9a-f-]+)/i.exec(text)?.[1] ?? null;
  return { urls: [...new Set(live)], version };
}

const fmtTime = (iso) => (iso ? iso.replace("T", " ").slice(0, 16) : "");
const runUrl = (id) => `${env.GITHUB_SERVER_URL ?? "https://github.com"}/${env.GITHUB_REPOSITORY}/actions/runs/${id}`;
const link = (url) => `[${url.replace(/^https:\/\//, "")}](${url})`;

export function renderBody(targets, state, repo) {
  const server = env.GITHUB_SERVER_URL ?? "https://github.com";
  const lines = [
    `## ${TITLE}`,
    "",
    "Tick a box to deploy `main` to that Worker. The box clears itself and the table shows the result.",
    "Only people with write access can deploy; other ticks are ignored.",
    `Merging the Release Please PR deploys every Worker. Manual run with inputs: [Deploy Workers](${server}/${repo}/actions/workflows/deploy-workers.yml).`,
    "",
    `- [ ] <!-- target:all --> **Deploy all** (${targets.length} Worker${targets.length === 1 ? "" : "s"})`,
    ...targets.map((t) => `- [ ] <!-- target:${t.id} --> **${t.id}** (\`${t.worker}\`)`),
    "",
    "| Target | Worker | Status | Live URL | Commit | When (UTC) | Run |",
    "|---|---|---|---|---|---|---|",
    ...targets.map((t) => {
      const s = state[t.id] ?? {};
      const commit = s.sha ? `[\`${s.sha.slice(0, 7)}\`](${server}/${repo}/commit/${s.sha})` : "";
      return `| ${t.id} | \`${t.worker}\` | ${s.status ?? "never deployed"} | ${(s.urls ?? []).map(link).join("<br>")} | ${commit} | ${fmtTime(s.at)} | ${s.run ? `[run](${runUrl(s.run)})` : ""} |`;
    }),
    "",
    "Rows come from the `wrangler*.jsonc` files at the repo root: add or remove one and this table follows on the next merge.",
    "",
    `<!-- deploy-state ${JSON.stringify(Object.fromEntries(targets.filter((t) => state[t.id]).map((t) => [t.id, state[t.id]])))} -->`,
  ];
  return lines.join("\n") + "\n";
}

async function gh(method, path, body) {
  const res = await fetch(`${env.GITHUB_API_URL ?? "https://api.github.com"}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok && !(method === "POST" && path.endsWith("/labels") && res.status === 422)) {
    throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  }
  return res.status === 204 ? null : res.json();
}

async function findIssue(repo) {
  const open = await gh("GET", `/repos/${repo}/issues?labels=${LABEL}&state=open&per_page=1`);
  return open[0] ?? null;
}

async function writeIssue(repo, issue, body) {
  if (dry) {
    process.stdout.write(body);
    return;
  }
  if (issue) {
    await gh("PATCH", `/repos/${repo}/issues/${issue.number}`, { body });
    return;
  }
  await gh("POST", `/repos/${repo}/labels`, { name: LABEL, color: "0e8a16", description: "The deploy dashboard issue" });
  const created = await gh("POST", `/repos/${repo}/issues`, { title: TITLE, body, labels: [LABEL] });
  console.log(`created ${created.html_url}; pin it so it stays on top of the Issues tab`);
}

function output(key, value) {
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `${key}=${value}\n`);
  else console.log(`${key}=${value}`);
}

async function canDeploy(repo, user) {
  if (dry) return true;
  const p = await gh("GET", `/repos/${repo}/collaborators/${encodeURIComponent(user)}/permission`);
  return ["admin", "maintain", "write"].includes(p.role_name ?? p.permission);
}

async function plan() {
  const repo = env.GITHUB_REPOSITORY;
  const targets = listTargets();
  const event = env.GITHUB_EVENT_PATH && existsSync(env.GITHUB_EVENT_PATH) ? JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, "utf8")) : {};
  let issue = null;
  let chosen = [];
  let note = "";
  if (env.GITHUB_EVENT_NAME === "issues") {
    issue = event.issue;
    // A tick on a row whose config was removed since the last render is ignored.
    const known = new Set(["all", ...targets.map((t) => t.id)]);
    const ids = ticked(issue?.body).filter((id) => known.has(id));
    const sender = event.sender?.login ?? "";
    if (ids.length && (await canDeploy(repo, sender))) chosen = select(ids.join(" "), targets);
    else if (ids.length) note = `ignored ticks by ${sender} (no write access)`;
  } else {
    chosen = select(env.INPUT_TARGETS, targets);
    issue = dry ? null : await findIssue(repo);
  }
  const state = readState(issue?.body);
  for (const t of chosen) state[t.id] = { ...state[t.id], status: "queued", run: env.GITHUB_RUN_ID };
  if (note) console.log(note);
  await writeIssue(repo, issue, renderBody(targets, state, repo));
  output("matrix", JSON.stringify(chosen));
  output("any", chosen.length ? "true" : "false");
}

function result(id, logPath, status) {
  if (!ID_RE.test(id)) throw new Error(`bad target id: ${id}`);
  const log = existsSync(logPath) ? readFileSync(logPath, "utf8") : "";
  const { urls, version } = parseWranglerLog(log);
  const ok = status === "success";
  const record = {
    status: ok ? "deployed" : "failed",
    urls: ok ? urls : [],
    version,
    sha: env.GITHUB_SHA,
    at: new Date().toISOString(),
    run: env.GITHUB_RUN_ID,
  };
  writeFileSync(`deploy-result-${id}.json`, JSON.stringify({ id, ...record }) + "\n");
  output("url", urls[0] ?? "");
}

async function render(dir = "deploy-results") {
  const repo = env.GITHUB_REPOSITORY;
  const targets = listTargets();
  const issue = dry ? null : await findIssue(repo);
  const state = readState(issue?.body);
  if (existsSync(dir)) {
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
      const { id, ...record } = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
      if (!ID_RE.test(id)) continue;
      // A failed deploy keeps the last good URL and commit visible.
      state[id] = record.status === "failed" ? { ...state[id], status: "failed", at: record.at, run: record.run } : record;
    }
  }
  for (const [id, s] of Object.entries(state)) {
    if (s.status === "queued" && s.run === env.GITHUB_RUN_ID) state[id] = { ...s, status: "failed (no result)" };
  }
  await writeIssue(repo, issue, renderBody(targets, state, repo));
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const [cmd, ...args] = process.argv.slice(2);
  const run = { plan, render: () => render(args[0]), result: () => result(...args) }[cmd];
  if (!run) {
    console.error("usage: deploy-dashboard.mjs plan | result <id> <log> <status> | render [dir]");
    process.exit(2);
  }
  Promise.resolve(run()).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
