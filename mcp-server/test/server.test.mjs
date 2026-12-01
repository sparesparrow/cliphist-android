// End-to-end test of the built MCP server (dist/index.js) against a fake ClipHist local API.
// Run with `npm test` (builds first). Needs no phone.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const TOKEN = "test-token-not-real";
const requests = [];
let api, client;

before(async () => {
  api = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      requests.push({ method: req.method, url: req.url, auth: req.headers.authorization, body });
      res.setHeader("Content-Type", "application/json");
      if (req.method === "POST" && req.url === "/items") return res.end(JSON.stringify({ id: "42", created: true }));
      if (req.url === "/items/missing") { res.statusCode = 404; return res.end('{"error":"not found"}'); }
      if (req.url.startsWith("/items")) return res.end(JSON.stringify({ items: [{ id: "1", content: "hello", type: "TEXT", timestamp: 0 }] }));
      if (req.url === "/stats") return res.end(JSON.stringify({ total: 1 }));
      res.statusCode = 404;
      res.end("{}");
    });
  });
  await new Promise((r) => api.listen(0, "127.0.0.1", r));
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(here, "..", "dist", "index.js")],
    env: { ...process.env, CLIPHIST_API_URL: `http://127.0.0.1:${api.address().port}`, CLIPHIST_API_TOKEN: TOKEN },
    stderr: "ignore",
  });
  client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(transport);
});

after(async () => {
  await client?.close();
  api?.close();
});

test("tools are listed, and add_to_clipboard says it does not touch the device clipboard (#43)", async () => {
  const { tools } = await client.listTools();
  const names = tools.map((t) => t.name).sort();
  assert.deepEqual(names, ["add_to_clipboard", "get_clipboard_history", "get_clipboard_item",
                           "get_clipboard_stats", "search_clipboard"]);
  const add = tools.find((t) => t.name === "add_to_clipboard");
  assert.match(add.description, /device clipboard is NOT changed/);
  assert.doesNotMatch(add.description, /appear .* on the device clipboard/);
  for (const t of tools.filter((t) => t.name !== "add_to_clipboard" && t.name !== "get_clipboard_stats")) {
    assert.match(t.description, /untrusted data/, `${t.name} warns that content is untrusted`);
  }
});

test("add_to_clipboard only POSTs /items and reports the history, not the clipboard", async () => {
  requests.length = 0;
  const r = await client.callTool({ name: "add_to_clipboard", arguments: { content: "Příliš žluťoučký kůň" } });
  assert.equal(r.isError, undefined);
  assert.match(r.content[0].text, /history \(the device clipboard is unchanged\)\. Item ID: 42/);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].method, "POST");
  assert.equal(requests[0].url, "/items");
  assert.equal(requests[0].auth, `Bearer ${TOKEN}`);
  assert.deepEqual(JSON.parse(requests[0].body), { content: "Příliš žluťoučký kůň" });
});

test("an API error comes back as a tool error", async () => {
  const r = await client.callTool({ name: "get_clipboard_item", arguments: { id: "missing" } });
  assert.equal(r.isError, true);
  assert.match(r.content[0].text, /^Error: ClipHist API error 404/);
});
