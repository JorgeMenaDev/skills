#!/usr/bin/env node
import { parseArgs } from "node:util";
import { getAccessToken } from "./gsc-fetch.mjs";
import { extractPageSignals, parseSitemap } from "./seo-diff.mjs";

const usage = `Usage: node inspect-release.mjs --site sc-domain:example.com --after 2026-12-01T14:00:00Z https://example.com/pricing
Inspect 1–10 expected self-canonical HTTPS pages on one origin after a release.
Uses the read-only GSC credentials from gsc-fetch.mjs. Defaults to /sitemap.xml.
--sitemap <url>  Same-origin XML sitemap or index (up to 20 child maps).
--after <time>   Release time with timezone. Use the next UTC midnight if only the UTC date is known.
Outputs JSON. A crawl before release cannot verify the change. No indexing requests.`;

async function readMap(url, origin) {
  if (new URL(url).origin !== origin) return null;
  const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
  if (!res.ok) return null;
  return parseSitemap(await res.text());
}

async function membership(sitemap, origin) {
  const root = await readMap(sitemap, origin);
  if (!root) return null;
  if (!root.index) return new Set(root.urls);
  if (!root.urls.length || root.urls.length > 20) return null;
  const pages = new Set();
  for (const url of root.urls) {
    const child = await readMap(url, origin);
    if (!child || child.index) return null;
    for (const page of child.urls) pages.add(page);
  }
  return pages;
}

async function inspect(url, site, token) {
  const res = await fetch("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(20000),
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ siteUrl: site, inspectionUrl: url }),
  });
  if (!res.ok) return { error: `HTTP ${res.status}` };
  const index = (await res.json()).inspectionResult?.indexStatusResult;
  if (!index) return { error: "missing index status" };
  const { verdict, coverageState, lastCrawlTime, userCanonical, googleCanonical } = index;
  return { verdict, coverageState, lastCrawlTime, userCanonical, googleCanonical };
}

async function live(url) {
  const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) });
  if (res.status !== 200) return { status: res.status };
  const { canonical, noindex } = extractPageSignals(await res.text(), url, res.status, res.headers.get("x-robots-tag") ?? "");
  return { status: res.status, canonical, noindex };
}

function decision({ url, page, inSitemap, index }, released) {
  if (page && (page.status !== 200 || page.noindex || page.canonical !== url)) return "check live page";
  if (inSitemap === false) return "missing from sitemap";
  if (!page || inSitemap === null || index.error) return "unknown";
  const crawl = Date.parse(index.lastCrawlTime);
  if (!Number.isFinite(crawl)) return "crawl unknown";
  if (crawl < released) return "await recrawl";
  if (index.verdict !== "PASS") return "check indexing";
  if (!index.googleCanonical || !index.userCanonical) return "canonical unknown";
  return index.googleCanonical === url && index.userCanonical === url ? "verified" : "check canonical";
}

async function main() {
  const { values: { site, after, sitemap, help }, positionals: urls } = parseArgs({
    allowPositionals: true,
    options: { site: { type: "string" }, after: { type: "string" }, sitemap: { type: "string" }, help: { type: "boolean", short: "h" } },
  });
  if (help) return console.log(usage);
  const released = Date.parse(after);
  if (!site || !Number.isFinite(released) || !/(Z|[+-]\d\d:\d\d)$/.test(after) || !urls.length || urls.length > 10) throw new Error(usage);
  const { origin } = new URL(urls[0]);
  const domain = site.startsWith("sc-domain:") && site.slice(10);
  const prefix = domain ? null : new URL(site);
  for (const url of urls) {
    const u = new URL(url);
    const inProperty = domain ? u.hostname === domain || u.hostname.endsWith(`.${domain}`) : u.origin === prefix.origin && u.href.startsWith(prefix.href);
    if (!inProperty || u.protocol !== "https:" || u.origin !== origin || u.hash || u.username || u.password) throw new Error(usage);
  }
  const map = sitemap ?? origin + "/sitemap.xml";
  const token = await getAccessToken(process.env.GSC_CREDENTIALS_DIR);
  const listed = await membership(map, origin).catch(() => null);
  const results = [];
  for (const url of urls) {
    const page = await live(url).catch(() => null);
    const index = await inspect(url, site, token).catch(() => ({ error: "inspection unavailable" }));
    const row = { url, page, inSitemap: listed?.has(url) ?? null, index };
    results.push({ ...row, decision: decision(row, released) });
  }
  console.log(JSON.stringify({ site, after, sitemap: map, observed: new Date().toISOString(), results }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
