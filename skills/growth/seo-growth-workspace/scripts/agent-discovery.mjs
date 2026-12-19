#!/usr/bin/env node

// Check whether an agent can find and sign in to a product's remote MCP server and agent docs.
// Read-only: one unauthenticated initialize request, public metadata GETs, no sign-in, no registration.

import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

const USAGE = `Usage:
  node agent-discovery.mjs --mcp https://app.example.com/api/mcp [--site https://example.com]
      [--registry-name io.github.owner/server] [--save responses.json]
  node agent-discovery.mjs --from-response responses.json

Checks the discovery chain an MCP client follows without credentials:
  1. An unauthenticated initialize answers 401 with WWW-Authenticate resource_metadata.
  2. Protected-resource metadata (RFC 9728) at the path-suffixed and root well-known URLs.
  3. Authorization-server metadata (RFC 8414 or OpenID) with PKCE S256 and dynamic registration.
  4. --site: <site>/llms.txt exists and no absolute link in it is missing (404, 410) or failing (5xx).
  5. --registry-name: the official MCP Registry's latest entry points at --mcp.
Sends no credentials and registers no client. --save keeps raw responses for replay.
Prints a findings table. Exits 1 when a Fix now finding blocks discovery.`;

const TIMEOUT = 15000;

async function get(url, init = {}) {
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(TIMEOUT), ...init });
    const body = (await res.text()).slice(0, 20000);
    return { url, status: res.status, wwwAuthenticate: res.headers.get("www-authenticate") ?? "", body };
  } catch (error) {
    return { url, status: 0, error: error.name };
  }
}

const json = (response) => {
  try { return response?.status === 200 ? JSON.parse(response.body) : null; } catch { return null; }
};

function wellKnown(resource, name) {
  const url = new URL(resource);
  const suffix = url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "");
  return { suffixed: `${url.origin}/.well-known/${name}${suffix}`, root: `${url.origin}/.well-known/${name}` };
}

async function collect({ mcp, site, registryName }) {
  const responses = { mcp, site: site ?? null, registryName: registryName ?? null };
  responses.initialize = await get(mcp, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {
      protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "agent-discovery-check", version: "1" } } }),
  });
  const advertised = /resource_metadata="([^"]+)"/.exec(responses.initialize.wwwAuthenticate)?.[1];
  const paths = wellKnown(mcp, "oauth-protected-resource");
  responses.resourceMetadata = {};
  for (const url of new Set([advertised, paths.suffixed, paths.root].filter(Boolean))) {
    responses.resourceMetadata[url] = await get(url);
  }
  const resource = Object.values(responses.resourceMetadata).map(json).find(Boolean);
  const issuer = resource?.authorization_servers?.[0];
  responses.authorizationServer = {};
  if (issuer) {
    for (const name of ["oauth-authorization-server", "openid-configuration"]) {
      const url = wellKnown(issuer, name).suffixed;
      responses.authorizationServer[url] = await get(url);
    }
  }
  if (site) {
    const llms = await get(new URL("/llms.txt", site).href);
    responses.llms = { ...llms, links: {} };
    const links = llms.status === 200 ? [...new Set(llms.body.match(/https?:\/\/[^\s)<>\]"']+/g) ?? [])] : [];
    for (const link of links.slice(0, 60)) {
      const { status } = await get(link.replace(/[.,;:]+$/, ""), { method: "GET" });
      responses.llms.links[link] = status;
    }
  }
  if (registryName) {
    responses.registry = await get(`https://registry.modelcontextprotocol.io/v0/servers?search=${encodeURIComponent(registryName)}`);
  }
  return responses;
}

const same = (a, b) => Boolean(a && b) && a.replace(/\/$/, "") === b.replace(/\/$/, "");

/** Turn saved responses into findings: [level, check, observed, consequence]. */
export function evaluate(r) {
  const out = [];
  const add = (level, check, observed, consequence = "") => out.push([level, check, observed, consequence]);
  const init = r.initialize;
  const advertised = /resource_metadata="([^"]+)"/.exec(init?.wwwAuthenticate ?? "")?.[1];
  if (init?.status === 401 && advertised) add("ok", "initialize", `401, resource_metadata ${advertised}`);
  else if (init?.status === 401) add("Fix next", "initialize", "401 without resource_metadata", "clients must guess the metadata URL");
  else if (init?.status === 200) add("ok", "initialize", "200 without sign-in (public server)");
  else add("Fix now", "initialize", `${init?.status ?? "not fetched"}`, "clients cannot start a session");

  const paths = wellKnown(r.mcp, "oauth-protected-resource");
  const meta = r.resourceMetadata ?? {};
  const state = (url) => (meta[url] ? meta[url].status : "not fetched");
  const resource = Object.values(meta).map(json).find(Boolean);
  if (init?.status === 200 && !resource) return finish(out, r);
  if (!resource) add("Fix now", "protected-resource metadata", `suffixed ${state(paths.suffixed)}, root ${state(paths.root)}`, "clients cannot find the sign-in server");
  else {
    add(same(resource.resource, r.mcp) ? "ok" : "Fix next", "metadata resource", resource.resource ?? "missing",
      same(resource.resource, r.mcp) ? "" : "clients may reject a token for a different resource");
    if (paths.suffixed !== paths.root && state(paths.root) !== 200) {
      add("Fix next", "root well-known", `suffixed ${state(paths.suffixed)}, root ${state(paths.root)}`,
        "clients that only try the root URL cannot discover sign-in; serve the same metadata there or document a manual client ID");
    }
  }
  const issuer = resource?.authorization_servers?.[0];
  const servers = Object.values(r.authorizationServer ?? {}).map(json).filter(Boolean);
  const server = servers[0];
  if (resource && !issuer) add("Fix now", "authorization server", "none listed", "clients cannot sign in");
  else if (issuer && !server) add("Fix now", "authorization-server metadata", `${issuer} unreadable`, "clients cannot sign in");
  else if (server) {
    add(server.code_challenge_methods_supported?.includes("S256") ? "ok" : "Fix next", "PKCE S256",
      JSON.stringify(server.code_challenge_methods_supported ?? "not advertised"));
    add(server.registration_endpoint ? "ok" : "Fix next", "dynamic client registration",
      server.registration_endpoint ? "advertised" : "not advertised",
      server.registration_endpoint ? "" : "clients that register themselves need a published client ID");
  }
  return finish(out, r);
}

function finish(out, r) {
  const add = (...row) => out.push(row);
  if (r.site) {
    if (r.llms?.status !== 200) add("Worth doing", "llms.txt", `${r.llms?.status ?? "not fetched"}`, "unproven for ranking; useful only as an agent map");
    else {
      // A sign-in wall (401, 403) or a POST-only endpoint (405) still exists; missing or failing links do not.
      const broken = Object.entries(r.llms.links ?? {}).filter(([, status]) => status === 0 || status === 404 || status === 410 || status >= 500);
      add(broken.length ? "Fix next" : "ok", "llms.txt links", `${Object.keys(r.llms.links ?? {}).length - broken.length}/${Object.keys(r.llms.links ?? {}).length} reachable`,
        broken.slice(0, 3).map(([url, status]) => `${status} ${url}`).join(", "));
    }
  }
  if (r.registryName) {
    const entries = (json(r.registry)?.servers ?? []).map((entry) => ({
      server: entry.server ?? entry, latest: entry._meta?.["io.modelcontextprotocol.registry/official"]?.isLatest,
    })).filter(({ server }) => server.name === r.registryName);
    const latest = entries.find(({ latest }) => latest) ?? entries.at(-1);
    if (!latest) add("Worth doing", "MCP Registry", r.registry ? "no entry" : "not fetched", "unknown, not absent, when the request failed");
    else {
      const remotes = (latest.server.remotes ?? []).map((remote) => remote.url);
      add(remotes.some((url) => same(url, r.mcp)) ? "ok" : "Fix next", "MCP Registry latest",
        `${latest.server.version} → ${remotes.join(", ") || "no remote"}`,
        remotes.some((url) => same(url, r.mcp)) ? "" : "directories that mirror the registry point agents elsewhere");
    }
  }
  return out;
}

export function render(findings) {
  const rows = findings.map((f) => `| ${f.map((cell) => String(cell).replaceAll("|", "\\|")).join(" | ")} |`);
  return ["| Level | Check | Observed | Consequence |", "| --- | --- | --- | --- |", ...rows].join("\n");
}

async function main() {
  const { values } = parseArgs({ options: {
    mcp: { type: "string" }, site: { type: "string" }, "registry-name": { type: "string" },
    save: { type: "string" }, "from-response": { type: "string" }, help: { type: "boolean", short: "h" },
  } });
  if (values.help) return console.log(USAGE);
  let responses;
  if (values["from-response"]) responses = JSON.parse(await readFile(values["from-response"], "utf8"));
  else if (values.mcp) responses = await collect({ mcp: values.mcp, site: values.site, registryName: values["registry-name"] });
  else { console.error(USAGE); process.exit(1); }
  if (values.save) await writeFile(values.save, `${JSON.stringify(responses, null, 1)}\n`);
  const findings = evaluate(responses);
  console.log(render(findings));
  process.exitCode = findings.some((f) => f[0] === "Fix now") ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) main();
