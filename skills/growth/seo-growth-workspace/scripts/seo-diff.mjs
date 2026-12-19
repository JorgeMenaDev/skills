#!/usr/bin/env node
/**
 * Release SEO snapshot and diff check for static builds (dist/) or live URLs.
 * Inspired by RomeoSEO/seo-change-monitor (MIT), extended with RFC 9309
 * robots.txt checks against rendered same-origin CSS, JS and image assets.
 *
 * Usage:
 *   node seo-diff.mjs snap --urls urls.txt [--out baseline.json]
 *   node seo-diff.mjs snap --dist dist --origin https://example.com --paths paths.txt [--out baseline.json]
 *   node seo-diff.mjs check snapshot.json
 *   node seo-diff.mjs diff baseline.json current.json
 */

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";

const UA = "seo-growth-workspace/9.12";
const TIMEOUT_MS = 20_000;

function usage() {
  return `Usage:
  node seo-diff.mjs snap --urls <file|url1,url2> [--out <file>]
  node seo-diff.mjs snap --dist <dir> --origin <https://example.com> --paths <file|p1,p2> [--out <file>]
  node seo-diff.mjs check <snapshot.json>
  node seo-diff.mjs diff <baseline.json> <current.json>

Commands:
  snap   Capture status, redirects, canonical, robots/noindex, title, H1, description,
         JSON-LD @types, hreflang, internal links, robots.txt, sitemap URL count, and
         same-origin rendered assets checked against robots.txt (RFC 9309).
  check  Inspect a single snapshot for standalone defects (blocked rendered assets,
         invalid JSON-LD, non-200 protected pages, hreflang sets without a self
         reference or a return link). Exits 1 on Fix now findings.
  diff   Compare baseline.json against current.json. Exits 1 on Fix now regressions.
         Never overwrites baseline.json; re-baseline deliberately after review.`;
}

function argValue(argv, name) {
  const i = argv.indexOf(name);
  if (i === -1) return null;
  const val = argv[i + 1];
  if (val === undefined || val.startsWith("--")) {
    throw new Error(`Missing value for ${name}`);
  }
  return val;
}

async function readList(spec) {
  if (existsSync(spec)) {
    const raw = await readFile(spec, "utf8");
    return raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
  }
  return spec
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeEntities(str) {
  return str.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (_, entity) => {
    if (entity[0] !== "#") return entities[entity.toLowerCase()];
    return String.fromCodePoint(Number(entity.slice(1).replace(/^x/i, "0x")));
  });
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function parseAttrs(raw) {
  const attrs = {};
  const re = /([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m;
  while ((m = re.exec(raw))) {
    attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "").trim();
  }
  return attrs;
}

/** Parse robots.txt into { groups: [{ agents: string[], rules: [{ type, path }] }], sitemaps: string[] }. */
export function parseRobotsTxt(text) {
  const groups = [];
  const sitemaps = [];
  let current = null;
  let seenRule = false;

  for (const rawLine of (text || "").split(/\r?\n/)) {
    const line = rawLine.split("#")[0].trim();
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (key === "sitemap") {
      if (value) sitemaps.push(value);
      continue;
    }
    if (key === "user-agent") {
      if (!current || seenRule) {
        current = { agents: [], rules: [] };
        groups.push(current);
        seenRule = false;
      }
      if (value) current.agents.push(value.toLowerCase());
      continue;
    }
    if ((key === "allow" || key === "disallow") && current) {
      seenRule = true;
      current.rules.push({ type: key, path: value });
    }
  }
  return { groups, sitemaps };
}

function robotsPatternMatches(pattern, urlPath) {
  if (pattern === "") return false;
  const endAnchor = pattern.endsWith("$");
  const core = endAnchor ? pattern.slice(0, -1) : pattern;
  const escaped = core.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  const re = new RegExp(`^${escaped}${endAnchor ? "$" : ""}`);
  return re.test(urlPath);
}

/**
 * Evaluate whether a robots.txt allows a given path+query for an agent (RFC 9309).
 * Uses specific agent group if present, else '*'; longest matching pattern wins, Allow beats Disallow on tie.
 */
export function isAllowedByRobots(robotsText, urlPath, agent = "googlebot") {
  const { groups } = parseRobotsTxt(robotsText);
  const target = agent.toLowerCase();
  const specific = groups.filter((g) => g.agents.includes(target));
  const selected = specific.length > 0 ? specific : groups.filter((g) => g.agents.includes("*"));
  const rules = selected.flatMap((g) => g.rules);

  let best = null;
  for (const rule of rules) {
    if (rule.type === "disallow" && rule.path === "") continue;
    if (!robotsPatternMatches(rule.path, urlPath)) continue;
    const len = rule.path.length;
    if (!best || len > best.len || (len === best.len && rule.type === "allow" && best.type !== "allow")) {
      best = { type: rule.type, path: rule.path, len };
    }
  }
  if (!best) return { allowed: true, matchedRule: null };
  return { allowed: best.type === "allow", matchedRule: `${best.type}:${best.path}` };
}

function robotsRuleSet(robotsText) {
  const { groups } = parseRobotsTxt(robotsText);
  const out = new Set();
  for (const g of groups) {
    for (const ua of g.agents) {
      for (const r of g.rules) {
        out.add(`${ua}|${r.type}:${r.path}`);
      }
    }
  }
  return out;
}

function extractJsonLdTypes(html) {
  const types = new Set();
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = parseAttrs(m[1]);
    if (!/application\/ld\+json/i.test(attrs.type || "")) continue;
    const body = m[2].trim();
    if (!body) continue;
    try {
      const parsed = JSON.parse(body);
      const walk = (node) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          for (const item of node) walk(item);
          return;
        }
        if (node["@type"]) {
          const arr = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
          for (const t of arr) if (typeof t === "string") types.add(t);
        }
        for (const v of Object.values(node)) walk(v);
      };
      walk(parsed);
    } catch {
      types.add("INVALID_JSON-LD");
    }
  }
  return [...types].sort();
}

function parseSrcsetUrls(srcset) {
  if (!srcset) return [];
  return srcset
    .split(",")
    .map((entry) => entry.trim().split(/\s+/)[0])
    .filter(Boolean);
}

/** Extract SEO signals and same-origin rendered assets from raw HTML. */
export function extractPageSignals(html, finalUrl, status, xRobotsTag = "", robotsText = "") {
  const originUrl = new URL(finalUrl);
  const origin = originUrl.origin;
  const resolveUrl = (raw) => {
    try {
      return new URL(raw, finalUrl).href;
    } catch {
      return null;
    }
  };

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : "";
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]));

  const schema = extractJsonLdTypes(html);

  // Consume whole tags before matching comments so quoted markup stays inside its attribute.
  const tags = /<!--[\s\S]*?-->|<(script|style|template|title)\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<(\/?[\w:-]+)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  let inHead = true;
  let description = null;
  const robotsMetas = [];
  const canonicals = [];
  const hreflang = {};
  let internalLinks = 0;
  const assetPaths = new Set();

  const addAsset = (raw) => {
    if (!raw || raw.startsWith("data:") || raw.startsWith("blob:")) return;
    const resolved = resolveUrl(raw);
    if (!resolved) return;
    const parsed = new URL(resolved);
    if (parsed.origin === origin) {
      assetPaths.add(`${parsed.pathname}${parsed.search}`);
    }
  };

  for (const m of html.matchAll(/<script\b([^>]*)>/gi)) {
    const a = parseAttrs(m[1]);
    if (a.src) addAsset(a.src);
  }

  for (const [, , name, attrs] of html.matchAll(tags)) {
    if (!name) continue;
    const tag = name.toLowerCase();
    if (tag === "/head" || tag === "body") inHead = false;
    if (!["meta", "link", "a", "img", "source"].includes(tag)) continue;
    const a = parseAttrs(attrs);
    if (tag === "meta") {
      const name = (a.name || "").toLowerCase();
      if (name === "description" && description === null) description = a.content ?? "";
      if (name === "robots" || name === "googlebot") robotsMetas.push((a.content || "").toLowerCase());
    } else if (tag === "link") {
      const rels = (a.rel || "").toLowerCase().split(/\s+/).filter(Boolean);
      if (rels.includes("canonical") && inHead) {
        canonicals.push(a.href ? resolveUrl(a.href) : null);
      }
      if (rels.includes("alternate") && a.hreflang && a.href) {
        const href = resolveUrl(a.href);
        if (href) hreflang[a.hreflang.toLowerCase()] = href;
      }
      if ((rels.includes("stylesheet") || (rels.includes("preload") && ["style", "script", "image"].includes((a.as || "").toLowerCase()))) && a.href) {
        addAsset(a.href);
      }
    } else if (tag === "a" && a.href && !a.href.startsWith("#") && !a.href.startsWith("mailto:") && !a.href.startsWith("tel:")) {
      const resolved = resolveUrl(a.href);
      if (resolved && new URL(resolved).origin === origin) internalLinks += 1;
    } else if (tag === "img" || tag === "source") {
      if (a.src) addAsset(a.src);
      for (const u of parseSrcsetUrls(a.srcset)) addAsset(u);
    }
  }

  const robotsCombined = `${robotsMetas.join(" ")} ${xRobotsTag.toLowerCase()}`.trim();
  const noindex = /(^|[\s,:])(noindex|none)\b/i.test(robotsCombined);

  const blockedAssets = [];
  if (robotsText) {
    for (const p of [...assetPaths].sort()) {
      const check = isAllowedByRobots(robotsText, p, "googlebot");
      if (!check.allowed) blockedAssets.push({ path: p, rule: check.matchedRule });
    }
  }

  return {
    status,
    finalUrl,
    canonical: canonicals.length === 1 ? canonicals[0] : null,
    robots: robotsMetas.join(" ").trim(),
    xRobotsTag: xRobotsTag.toLowerCase(),
    noindex,
    title,
    h1,
    description,
    schema,
    hreflang,
    internalLinks,
    assetCount: assetPaths.size,
    blockedAssets,
  };
}

async function fetchText(url) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA },
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const buf = Buffer.from(await res.arrayBuffer());
    const text = buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf).toString("utf8") : buf.toString("utf8");
    const xRobots = res.headers.get("x-robots-tag") || "";
    return { status: res.status, finalUrl: res.url || url, xRobots, text };
  } catch (err) {
    return { status: 0, finalUrl: url, xRobots: "", text: "", error: String(err.message || err) };
  }
}

export function parseSitemap(xml) {
  // Keep CDATA as text so markup examples cannot create locations or change the map type.
  const active = xml.replace(/<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>/g,
    (_, text) => text === undefined ? "" : text.replaceAll("&", "&amp;").replaceAll("<", "&lt;"));
  const root = active.match(/^\s*(?:<\?xml[^>]*>\s*)?<(urlset|sitemapindex)\b[^>]*>([\s\S]*)<\/\1>\s*$/i);
  if (!root) return null;
  const urls = [...root[2].matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/gi)].map((m) => decodeEntities(m[1].trim()));
  return { index: root[1].toLowerCase() === "sitemapindex", urls };
}

async function countSitemapLive(url, depth = 0) {
  const res = await fetchText(url);
  if (res.status !== 200) return 0;
  const map = parseSitemap(res.text);
  if (!map) return 0;
  const locs = map.urls;
  if (map.index && depth === 0) {
    let total = 0;
    for (const child of locs) total += await countSitemapLive(child, 1);
    return total;
  }
  return locs.length;
}

async function snapLive(urls) {
  const origin = new URL(urls[0]).origin;
  const robots = await fetchText(`${origin}/robots.txt`);
  const robotsTxt = robots.status === 200 ? robots.text : "";
  const { sitemaps } = parseRobotsTxt(robotsTxt);
  const mapUrls = sitemaps.length > 0 ? sitemaps : [`${origin}/sitemap.xml`];
  let sitemapUrls = 0;
  for (const m of mapUrls) sitemapUrls += await countSitemapLive(m);

  const pages = {};
  for (const url of urls) {
    const res = await fetchText(url);
    pages[url] = extractPageSignals(res.text, res.finalUrl, res.status, res.xRobots, robotsTxt);
  }
  return {
    mode: "live",
    origin,
    capturedAt: new Date().toISOString(),
    robotsStatus: robots.status,
    robotsTxt,
    sitemapUrls,
    pages,
  };
}

function resolveDistFile(distDir, routePath) {
  const clean = routePath.replace(/^\/+/, "").replace(/\/+$/, "");
  const candidates = clean
    ? [path.join(distDir, clean, "index.html"), path.join(distDir, `${clean}.html`)]
    : [path.join(distDir, "index.html")];
  for (const c of candidates) if (existsSync(c)) return c;
  return null;
}

async function countSitemapDist(distDir) {
  const candidates = ["sitemap-index.xml", "sitemap.xml"];
  for (const name of candidates) {
    const full = path.join(distDir, name);
    if (!existsSync(full)) continue;
    const xml = await readFile(full, "utf8");
    const locs = [...xml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map((m) => decodeEntities(m[1].trim()));
    if (/<sitemapindex\b/i.test(xml)) {
      let total = 0;
      for (const loc of locs) {
        try {
          const p = new URL(loc).pathname.replace(/^\/+/, "");
          const child = path.join(distDir, p);
          if (existsSync(child)) {
            const cxml = await readFile(child, "utf8");
            total += [...cxml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].length;
          }
        } catch {
          // ignore malformed loc
        }
      }
      return total;
    }
    return locs.length;
  }
  return 0;
}

async function snapDist(distDir, origin, routePaths) {
  const normOrigin = origin.replace(/\/+$/, "");
  const robotsPath = path.join(distDir, "robots.txt");
  const robotsStatus = existsSync(robotsPath) ? 200 : 404;
  const robotsTxt = robotsStatus === 200 ? await readFile(robotsPath, "utf8") : "";
  const sitemapUrls = await countSitemapDist(distDir);

  const pages = {};
  for (const route of routePaths) {
    const normRoute = route.startsWith("/") ? route : `/${route}`;
    const url = `${normOrigin}${normRoute}`;
    const file = resolveDistFile(distDir, normRoute);
    if (!file) {
      pages[url] = extractPageSignals("", url, 404, "", robotsTxt);
      continue;
    }
    const html = await readFile(file, "utf8");
    pages[url] = extractPageSignals(html, url, 200, "", robotsTxt);
  }
  return {
    mode: "dist",
    origin: normOrigin,
    capturedAt: new Date().toISOString(),
    robotsStatus,
    robotsTxt,
    sitemapUrls,
    pages,
  };
}

/** Check a single snapshot for standalone Fix now issues. */
export function checkSnapshot(snap) {
  const findings = [];
  if (snap.robotsStatus === 0 || snap.robotsStatus >= 500) {
    findings.push(["Fix now", "site", "robotsStatus", snap.robotsStatus, "robots.txt unreachable/5xx"]);
  }
  for (const [url, p] of Object.entries(snap.pages || {})) {
    if (p.status !== 200) findings.push(["Fix now", url, "status", p.status, "expected 200"]);
    if ((p.schema || []).includes("INVALID_JSON-LD")) {
      findings.push(["Fix now", url, "schema", "INVALID_JSON-LD", "invalid JSON-LD block"]);
    }
    if ((p.blockedAssets || []).length > 0) {
      const sample = p.blockedAssets.slice(0, 3).map((b) => `${b.path} (${b.rule})`).join(", ");
      findings.push(["Fix now", url, "blockedAssets", p.blockedAssets.length, sample]);
    }
  }
  findings.push(...checkHreflang(snap.pages || {}));
  return findings;
}

const sameUrl = (a, b) => Boolean(a && b) && a.replace(/\/$/, "") === b.replace(/\/$/, "");

/**
 * Hreflang sets must list the page itself and be confirmed by every target.
 * Only captured targets are judged; an uncaptured target stays unknown.
 */
export function checkHreflang(pages) {
  const findings = [];
  const entries = Object.entries(pages);
  const find = (href) => entries.find(([url, p]) => sameUrl(url, href) || sameUrl(p.finalUrl, href))?.[1];
  for (const [url, p] of entries) {
    const set = Object.entries(p.hreflang || {});
    if (p.status !== 200 || set.length === 0) continue;
    const self = p.canonical || p.finalUrl || url;
    if (!set.some(([, href]) => sameUrl(href, self))) {
      findings.push(["Fix next", url, "hreflang self", "missing", "the set does not list this page, so search engines may ignore it"]);
    }
    for (const [lang, href] of set) {
      if (sameUrl(href, self)) continue;
      const target = find(href);
      if (!target) {
        findings.push(["Worth doing", url, `hreflang ${lang}`, href, "target not in this snapshot: capture it to confirm the return link"]);
      } else if (target.status !== 200) {
        findings.push(["Fix next", url, `hreflang ${lang}`, href, `target answers ${target.status}`]);
      } else if (!Object.values(target.hreflang || {}).some((back) => sameUrl(back, self))) {
        findings.push(["Fix next", url, `hreflang ${lang}`, href, "target does not link back, so the pair may be ignored"]);
      }
    }
  }
  return findings;
}

/** Compare baseline snapshot against current snapshot. */
export function diffSnapshots(oldSnap, newSnap) {
  const out = [];
  const add = (lvl, target, field, before, after) => out.push([lvl, target, field, before, after]);

  const oldRules = robotsRuleSet(oldSnap.robotsTxt || "");
  const newRules = robotsRuleSet(newSnap.robotsTxt || "");
  for (const r of [...newRules].sort()) {
    if (oldRules.has(r)) continue;
    const [ua, rule] = r.split("|");
    if (rule.startsWith("disallow:") && rule !== "disallow:") {
      const lvl = ["*", "googlebot", "bingbot"].includes(ua) ? "Fix now" : "Fix next";
      add(lvl, "site", "robots.txt new disallow", "", r);
    }
  }
  for (const r of [...oldRules].sort()) {
    if (!newRules.has(r) && r.includes("|allow:")) {
      add("Fix next", "site", "robots.txt allow removed", r, "");
    }
  }

  const badRobots = (c) => c === 0 || c >= 500;
  if (badRobots(newSnap.robotsStatus) && !badRobots(oldSnap.robotsStatus)) {
    add("Fix now", "site", "robotsStatus", oldSnap.robotsStatus, newSnap.robotsStatus);
  }
  if ((oldSnap.sitemapUrls || 0) > 0) {
    if ((newSnap.sitemapUrls || 0) === 0) {
      add("Fix now", "site", "sitemapUrls", oldSnap.sitemapUrls, 0);
    } else if (newSnap.sitemapUrls < 0.9 * oldSnap.sitemapUrls) {
      add("Fix next", "site", "sitemapUrls", oldSnap.sitemapUrls, newSnap.sitemapUrls);
    }
  }

  for (const [url, o] of Object.entries(oldSnap.pages || {})) {
    const n = (newSnap.pages || {})[url];
    if (!n) {
      add("Fix now", url, "page", "in baseline", "missing");
      continue;
    }
    if (o.status === 200 && n.status !== 200) add("Fix now", url, "status", o.status, n.status);
    if (n.noindex !== o.noindex) add(n.noindex ? "Fix now" : "Fix next", url, "noindex", o.noindex, n.noindex);
    if (n.canonical !== o.canonical) {
      const severe = !n.canonical || n.canonical !== n.finalUrl;
      add(severe ? "Fix now" : "Fix next", url, "canonical", o.canonical, n.canonical);
    }
    for (const k of ["finalUrl", "title"]) {
      if (o[k] !== n[k]) add("Fix next", url, k, o[k], n[k]);
    }
    if (JSON.stringify(o.h1) !== JSON.stringify(n.h1)) add("Fix next", url, "h1", JSON.stringify(o.h1), JSON.stringify(n.h1));
    if (JSON.stringify(o.hreflang) !== JSON.stringify(n.hreflang)) {
      add("Fix next", url, "hreflang", JSON.stringify(o.hreflang), JSON.stringify(n.hreflang));
    }
    if ((n.schema || []).includes("INVALID_JSON-LD") && !(o.schema || []).includes("INVALID_JSON-LD")) {
      add("Fix now", url, "schema", JSON.stringify(o.schema), "INVALID_JSON-LD");
    } else {
      const gone = (o.schema || []).filter((t) => !(n.schema || []).includes(t));
      if (gone.length > 0) add("Fix next", url, "schema removed", gone.join(","), "");
    }
    if (o.internalLinks > 0 && n.internalLinks < 0.7 * o.internalLinks) {
      add("Fix next", url, "internalLinks", o.internalLinks, n.internalLinks);
    }
    const oldBlocked = new Set((o.blockedAssets || []).map((b) => b.path));
    const newlyBlocked = (n.blockedAssets || []).filter((b) => !oldBlocked.has(b.path));
    if (newlyBlocked.length > 0) {
      add(
        "Fix now",
        url,
        "blockedAssets",
        oldBlocked.size,
        newlyBlocked.slice(0, 3).map((b) => `${b.path} (${b.rule})`).join(", "),
      );
    }
    if (o.description !== n.description) add("Worth doing", url, "description", o.description, n.description);
  }

  const order = ["Fix now", "Fix next", "Worth doing"];
  out.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
  return out;
}

function printFindings(findings) {
  for (const row of findings) console.log(row.join(" | "));
  return findings.some((r) => r[0] === "Fix now") ? 1 : 0;
}

async function main() {
  const argv = process.argv.slice(2);
  const cmd = argv[0];
  if (!cmd || cmd === "--help" || cmd === "-h") {
    console.log(usage());
    return;
  }

  if (cmd === "snap") {
    const dist = argValue(argv, "--dist");
    const outPath = argValue(argv, "--out");
    let snap;
    if (dist) {
      const origin = argValue(argv, "--origin");
      const pathsArg = argValue(argv, "--paths");
      if (!origin || !pathsArg) throw new Error("--dist requires --origin and --paths");
      snap = await snapDist(dist, origin, await readList(pathsArg));
    } else {
      const urlsArg = argValue(argv, "--urls");
      if (!urlsArg) throw new Error("snap requires --urls or --dist");
      snap = await snapLive(await readList(urlsArg));
    }
    const json = `${JSON.stringify(snap, null, 2)}\n`;
    if (outPath) {
      await writeFile(outPath, json, "utf8");
      console.error(`Wrote ${outPath} (${Object.keys(snap.pages).length} pages)`);
    } else {
      process.stdout.write(json);
    }
    return;
  }

  if (cmd === "check") {
    const snapPath = argv[1];
    if (!snapPath) throw new Error("check requires <snapshot.json>");
    const snap = JSON.parse(await readFile(snapPath, "utf8"));
    const code = printFindings(checkSnapshot(snap));
    process.exitCode = code;
    return;
  }

  if (cmd === "diff") {
    const [oldPath, newPath] = argv.slice(1);
    if (!oldPath || !newPath) throw new Error("diff requires <baseline.json> <current.json>");
    const oldSnap = JSON.parse(await readFile(oldPath, "utf8"));
    const newSnap = JSON.parse(await readFile(newPath, "utf8"));
    const code = printFindings(diffSnapshots(oldSnap, newSnap));
    process.exitCode = code;
    return;
  }

  throw new Error(`Unknown command: ${cmd}\n\n${usage()}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
