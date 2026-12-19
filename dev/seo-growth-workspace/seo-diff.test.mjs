import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  checkHreflang,
  checkSnapshot,
  diffSnapshots,
  extractPageSignals,
  isAllowedByRobots,
} from "../../skills/growth/seo-growth-workspace/scripts/seo-diff.mjs";

test("RFC 9309 longest-match robots evaluation handles Next.js assetPrefix and /_next/image", () => {
  const blocked = "User-agent: *\nAllow: /\nDisallow: /_next/\nDisallow: /admin/\n";
  assert.equal(isAllowedByRobots(blocked, "/_landing-assets/_next/static/app.js").allowed, true);
  assert.equal(isAllowedByRobots(blocked, "/_next/image?url=%2Fhero.png&w=1080").allowed, false);
  assert.equal(isAllowedByRobots(blocked, "/admin/panel").allowed, false);

  const allowed = "User-agent: *\nAllow: /\nAllow: /_next/image\nDisallow: /_next/\nDisallow: /admin/\n";
  assert.equal(isAllowedByRobots(allowed, "/_next/image?url=%2Fhero.png&w=1080").allowed, true);
  assert.equal(isAllowedByRobots(allowed, "/_next/static/chunk.js").allowed, false);
  assert.equal(isAllowedByRobots(allowed, "/admin/panel").allowed, false);
});

test("extractPageSignals flags blocked same-origin assets and invalid JSON-LD", () => {
  const html = `<!doctype html><html><head>
    <title>Home | Example</title>
    <meta name="description" content="Desc">
    <link rel="canonical" href="https://example.com/">
    <link rel="stylesheet" href="/_landing-assets/_next/static/app.css">
    <script type="application/ld+json">{ invalid json</script>
  </head><body>
    <h1>Hello</h1>
    <img src="/_next/image?url=%2Fhero.png&w=1080" srcset="/_next/image?url=%2Fhero.png&w=640 640w">
    <a href="/pricing">Pricing</a>
  </body></html>`;
  const robots = "User-agent: *\nAllow: /\nDisallow: /_next/\n";
  const page = extractPageSignals(html, "https://example.com/", 200, "", robots);
  assert.equal(page.status, 200);
  assert.equal(page.canonical, "https://example.com/");
  assert.deepEqual(page.h1, ["Hello"]);
  assert.deepEqual(page.schema, ["INVALID_JSON-LD"]);
  assert.equal(page.internalLinks, 1);
  assert.equal(page.blockedAssets.length, 2);

  const standalone = checkSnapshot({
    robotsStatus: 200,
    robotsTxt: robots,
    sitemapUrls: 5,
    pages: { "https://example.com/": page },
  });
  assert.equal(standalone.filter((f) => f[0] === "Fix now").length, 2);
});

test("diffSnapshots separates Fix now regressions from Fix next warnings", () => {
  const base = {
    robotsStatus: 200,
    robotsTxt: "User-agent: *\nAllow: /\n",
    sitemapUrls: 20,
    pages: {
      "https://example.com/": {
        status: 200,
        finalUrl: "https://example.com/",
        canonical: "https://example.com/",
        noindex: false,
        title: "Home",
        h1: ["Home"],
        description: "Desc",
        schema: ["Organization", "WebSite"],
        hreflang: {},
        internalLinks: 10,
        blockedAssets: [],
      },
    },
  };
  assert.deepEqual(diffSnapshots(base, base), []);

  const regressed = structuredClone(base);
  regressed.robotsTxt = "User-agent: *\nAllow: /\nDisallow: /pricing\n";
  regressed.pages["https://example.com/"].noindex = true;
  regressed.pages["https://example.com/"].canonical = "https://other.example.com/";
  regressed.pages["https://example.com/"].title = "New Home";
  const findings = diffSnapshots(base, regressed);
  assert.equal(findings.filter((f) => f[0] === "Fix now").length, 3);
  assert.equal(findings.filter((f) => f[0] === "Fix next").length, 1);
});

test("CLI --dist mode snapshots built static HTML without network", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "seo-diff-test-"));
  try {
    await mkdir(path.join(dir, "precios"), { recursive: true });
    await writeFile(path.join(dir, "robots.txt"), "User-agent: *\nAllow: /\n");
    await writeFile(
      path.join(dir, "sitemap.xml"),
      "<urlset><url><loc>https://example.com/</loc></url><url><loc>https://example.com/precios</loc></url></urlset>",
    );
    await writeFile(
      path.join(dir, "index.html"),
      '<html><head><title>Home</title><link rel="canonical" href="https://example.com/"></head><body><h1>Hi</h1></body></html>',
    );
    await writeFile(
      path.join(dir, "precios", "index.html"),
      '<html><head><title>Precios</title><link rel="canonical" href="https://example.com/precios"></head><body><h1>Precios</h1></body></html>',
    );
    const { execFileSync } = await import("node:child_process");
    const script = path.resolve("skills/growth/seo-growth-workspace/scripts/seo-diff.mjs");
    const out = execFileSync(
      process.execPath,
      [script, "snap", "--dist", dir, "--origin", "https://example.com", "--paths", "/,/precios"],
      { encoding: "utf8" },
    );
    const snap = JSON.parse(out);
    assert.equal(snap.mode, "dist");
    assert.equal(snap.sitemapUrls, 2);
    assert.equal(snap.pages["https://example.com/"].status, 200);
    assert.equal(snap.pages["https://example.com/precios"].title, "Precios");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("checkHreflang flags a missing self reference and a one-way pair, and leaves uncaptured targets unknown", () => {
  const page = (hreflang) => ({ status: 200, finalUrl: "", canonical: "", hreflang });
  const pages = {
    "https://example.com/": { ...page({ es: "https://example.com/", en: "https://example.com/en" }), canonical: "https://example.com/" },
    "https://example.com/en": { ...page({ en: "https://example.com/en" }), canonical: "https://example.com/en" },
    "https://example.com/precios": { ...page({ en: "https://example.com/en/pricing" }), canonical: "https://example.com/precios" },
    "https://example.com/guia": { ...page({ es: "https://example.com/guia/", en: "https://example.com/en/guide" }), canonical: "https://example.com/guia" },
  };
  const findings = checkHreflang(pages);
  const about = (url) => findings.filter((f) => f[1] === url).map((f) => [f[0], f[2]]);
  assert.deepEqual(about("https://example.com/"), [["Fix next", "hreflang en"]]);
  assert.deepEqual(about("https://example.com/en"), []);
  assert.deepEqual(about("https://example.com/precios"), [["Fix next", "hreflang self"], ["Worth doing", "hreflang en"]]);
  assert.deepEqual(about("https://example.com/guia"), [["Worth doing", "hreflang en"]]);

  const paired = structuredClone(pages);
  paired["https://example.com/en"].hreflang.es = "https://example.com/";
  assert.deepEqual(checkHreflang(paired).filter((f) => f[1] === "https://example.com/"), []);
  assert.equal(checkSnapshot({ robotsStatus: 200, pages }).filter((f) => f[0] === "Fix now").length, 0);
});
