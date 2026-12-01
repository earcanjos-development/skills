// node --test: the MCP schema portability check (ADR 0014).
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { listTools, schemaProblems, serversFromMcpJson } from "./check-mcp-schemas.mjs";

test("schemaProblems: object schemas pass, top-level combinators fail", () => {
  assert.deepEqual(schemaProblems({ inputSchema: { type: "object", properties: { a: { oneOf: [] } } } }), []);
  assert.deepEqual(schemaProblems({ inputSchema: { type: "object", oneOf: [{}, {}] } }), ['top-level "oneOf"']);
  assert.deepEqual(schemaProblems({ inputSchema: { anyOf: [] } }), ['type is undefined, not "object"', 'top-level "anyOf"']);
});

test("serversFromMcpJson: stdio servers only, with args and env", () => {
  const text = JSON.stringify({
    mcpServers: {
      fallow: { type: "stdio", command: "npx", args: ["--no", "fallow-mcp"], env: { A: "1" } },
      web: { type: "http", url: "https://x" },
      bare: { command: "srv" },
    },
  });
  assert.deepEqual(serversFromMcpJson(text), [
    { name: "fallow", command: "npx", args: ["--no", "fallow-mcp"], env: { A: "1" } },
    { name: "bare", command: "srv", args: [], env: {} },
  ]);
});

// A tiny stdio MCP server: two pages of tools, one not portable, plus a log line.
const SERVER = `
const rl = require("node:readline").createInterface({ input: process.stdin });
const out = (m) => process.stdout.write(JSON.stringify(m) + "\\n");
process.stdout.write("starting up\\n");
rl.on("line", (l) => {
  const m = JSON.parse(l);
  if (m.method === "initialize") out({ jsonrpc: "2.0", id: m.id, result: { protocolVersion: "2025-06-18", capabilities: { tools: {} } } });
  if (m.method === "tools/list" && !m.params.cursor) out({ jsonrpc: "2.0", id: m.id, result: { tools: [{ name: "ok", inputSchema: { type: "object" } }], nextCursor: "2" } });
  if (m.method === "tools/list" && m.params.cursor === "2") out({ jsonrpc: "2.0", id: m.id, result: { tools: [{ name: "bad", inputSchema: { type: "object", oneOf: [] } }] } });
});
`;

test("listTools: speaks MCP over stdio and follows pages", async () => {
  const dir = mkdtempSync(join(tmpdir(), "mcp-"));
  writeFileSync(join(dir, "server.cjs"), SERVER);
  const tools = await listTools("node", ["server.cjs"], { cwd: dir, timeoutMs: 5000 });
  assert.deepEqual(tools.map((t) => t.name), ["ok", "bad"]);
  assert.deepEqual(tools.flatMap(schemaProblems), ['top-level "oneOf"']);
});

test("listTools: a server that dies fails with a reason", async () => {
  await assert.rejects(listTools("node", ["-e", "process.exit(3)"], { timeoutMs: 5000 }), /exited|no answer/);
});
