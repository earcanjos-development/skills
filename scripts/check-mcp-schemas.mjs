#!/usr/bin/env node
// Checks that an MCP server's tools work with every agent we use, not only
// Claude (ADR 0014). OpenAI-style providers, which opencode, Codex and Cursor
// can use, reject a whole request when one tool's input schema has a
// top-level oneOf, anyOf, allOf, enum, const or not, or a type other than
// "object". Claude accepts those, so the break only shows outside Claude.
// Node stdlib only.
//
//   check-mcp-schemas.mjs [--cwd DIR] -- <command> [args...]
//   check-mcp-schemas.mjs --mcp-json DIR/.mcp.json [--cwd DIR]   every stdio server in it
//
// Starts each server over stdio, lists its tools and prints one line per
// problem. Exit 1 when any tool is not portable, 2 when a server cannot be
// listed. Run it whenever a pinned tool that ships an MCP server moves.
import { spawn } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const FORBIDDEN_TOP = ["oneOf", "anyOf", "allOf", "enum", "const", "not"];

export function schemaProblems(tool) {
  const s = tool.inputSchema ?? {};
  const out = [];
  if (s.type !== "object") out.push(`type is ${JSON.stringify(s.type)}, not "object"`);
  for (const key of FORBIDDEN_TOP) if (key in s) out.push(`top-level "${key}"`);
  return out;
}

// Speaks newline-delimited JSON-RPC to a stdio MCP server: initialize, then
// tools/list (following nextCursor). Resolves with the tools.
export function listTools(command, args, { cwd, env, timeoutMs = 30000 } = {}) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, ...env }, stdio: ["pipe", "pipe", "pipe"] });
    const pending = new Map();
    const tools = [];
    let nextId = 1;
    let buffer = "";
    let stderr = "";
    const timer = setTimeout(() => finish(new Error(`no answer in ${timeoutMs} ms`)), timeoutMs);
    function finish(err) {
      clearTimeout(timer);
      child.kill();
      if (err) reject(new Error(`${err.message}${stderr ? `\n${stderr.trim().slice(0, 500)}` : ""}`));
      else resolvePromise(tools);
    }
    function send(method, params, notify = false) {
      const msg = { jsonrpc: "2.0", method, ...(params ? { params } : {}) };
      if (notify) return child.stdin.write(`${JSON.stringify(msg)}\n`);
      const id = nextId++;
      child.stdin.write(`${JSON.stringify({ ...msg, id })}\n`);
      return new Promise((res, rej) => pending.set(id, { res, rej }));
    }
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", finish);
    child.on("exit", (code) => pending.size && finish(new Error(`server exited (${code}) before answering`)));
    child.stdout.on("data", (d) => {
      buffer += d;
      let nl;
      while ((nl = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line) continue;
        let msg;
        try {
          msg = JSON.parse(line);
        } catch {
          continue; // a server log line on stdout
        }
        const p = pending.get(msg.id);
        if (!p) continue;
        pending.delete(msg.id);
        if (msg.error) p.rej(new Error(msg.error.message ?? JSON.stringify(msg.error)));
        else p.res(msg.result);
      }
    });
    (async () => {
      await send("initialize", {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "check-mcp-schemas", version: "1" },
      });
      send("notifications/initialized", null, true);
      let cursor;
      do {
        const page = await send("tools/list", cursor ? { cursor } : {});
        tools.push(...(page.tools ?? []));
        cursor = page.nextCursor;
      } while (cursor);
      finish();
    })().catch(finish);
  });
}

export function serversFromMcpJson(text) {
  const servers = JSON.parse(text).mcpServers ?? {};
  return Object.entries(servers)
    .filter(([, s]) => s.command && (s.type ?? "stdio") === "stdio")
    .map(([name, s]) => ({ name, command: s.command, args: s.args ?? [], env: s.env ?? {} }));
}

async function main(argv) {
  const dash = argv.indexOf("--");
  const flags = dash >= 0 ? argv.slice(0, dash) : argv;
  const flag = (name) => (flags.includes(name) ? flags[flags.indexOf(name) + 1] : undefined);
  let servers;
  let cwd = flag("--cwd");
  if (flag("--mcp-json")) {
    const file = resolve(flag("--mcp-json"));
    cwd ??= dirname(file);
    servers = serversFromMcpJson(readFileSync(file, "utf8"));
  } else if (dash >= 0 && argv[dash + 1]) {
    servers = [{ name: argv[dash + 1], command: argv[dash + 1], args: argv.slice(dash + 2), env: {} }];
  } else {
    console.error("usage: check-mcp-schemas.mjs [--cwd DIR] -- <command> [args...] | --mcp-json FILE [--cwd DIR]");
    return 2;
  }
  let bad = 0;
  let broken = 0;
  for (const s of servers) {
    try {
      const tools = await listTools(s.command, s.args, { cwd, env: s.env });
      const problems = tools.flatMap((t) => schemaProblems(t).map((p) => `${s.name}: ${t.name}: ${p}`));
      problems.forEach((p) => console.log(`[fail] ${p}`));
      console.log(`${s.name}: ${tools.length} tool(s), ${problems.length} not portable`);
      bad += problems.length;
    } catch (err) {
      console.log(`[error] ${s.name}: ${err.message}`);
      broken += 1;
    }
  }
  return broken ? 2 : bad ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}
