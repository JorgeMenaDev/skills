import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluate } from "../../skills/growth/seo-growth-workspace/scripts/agent-discovery.mjs";

const saved = JSON.parse(readFileSync(new URL("./fixtures/agent-discovery-saved.json", import.meta.url), "utf8"));
const levels = (findings) => Object.fromEntries(findings.map(([level, check]) => [check, level]));

test("flags a root well-known 404, missing registration, a dead llms.txt link and a stale registry remote", () => {
  const found = levels(evaluate(saved));
  assert.equal(found["initialize"], "ok");
  assert.equal(found["root well-known"], "Fix next");
  assert.equal(found["PKCE S256"], "ok");
  assert.equal(found["dynamic client registration"], "Fix next");
  assert.equal(found["llms.txt links"], "Fix next", "404 is broken; the 401 MCP link is reachable");
  assert.equal(found["MCP Registry latest"], "Fix next");
});

test("a complete chain passes, and a server whose metadata is unreachable blocks discovery", () => {
  const good = structuredClone(saved);
  good.resourceMetadata["https://app.example.com/.well-known/oauth-protected-resource"] = { status: 200, body: "{}" };
  good.authorizationServer["https://auth.example.com/.well-known/oauth-authorization-server"].body =
    JSON.stringify({ code_challenge_methods_supported: ["S256"], registration_endpoint: "https://auth.example.com/register" });
  good.llms.links = { "https://example.com/docs": 200 };
  good.registry.body = JSON.stringify({ servers: [{ server: { name: "io.github.example/app", version: "1.2.0", remotes: [{ url: "https://app.example.com/api/mcp/" }] } }] });
  assert.deepEqual(evaluate(good).filter(([level]) => level !== "ok"), []);

  const broken = structuredClone(saved);
  for (const response of Object.values(broken.resourceMetadata)) response.status = 404;
  assert.equal(levels(evaluate(broken))["protected-resource metadata"], "Fix now");
  const missing = { mcp: "https://app.example.com/api/mcp", initialize: { status: 404 } };
  assert.equal(levels(evaluate(missing))["initialize"], "Fix now");
});

test("missing evidence stays unknown rather than absent", () => {
  const offline = { ...saved, registry: undefined, llms: undefined };
  const rows = evaluate(offline);
  assert.match(rows.find(([, check]) => check === "MCP Registry").at(2), /not fetched/);
  assert.match(rows.find(([, check]) => check === "llms.txt").at(2), /not fetched/);
});
