#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API = "https://api.dataforseo.com/v3/keywords_data/google_ads";
const LABS = "https://api.dataforseo.com/v3/dataforseo_labs/google";
const MODES = {
  volume: { endpoint: `${API}/search_volume/live`, limit: 1000, flag: "--keywords" },
  ideas: { endpoint: `${API}/keywords_for_keywords/live`, limit: 20, flag: "--seeds" },
  suggest: { endpoint: `${LABS}/keyword_suggestions/live`, limit: 1, flag: "--suggest" },
  difficulty: { endpoint: `${LABS}/keyword_overview/live`, limit: 700, flag: "--difficulty" },
  ranked: { endpoint: `${LABS}/ranked_keywords/live`, limit: 1, flag: "--ranked" },
};

const LABS_MODES = new Set(["suggest", "difficulty", "ranked"]);
const EXACT_MODES = new Set(["volume", "difficulty"]);

function usage() {
  return `Usage:
  DATAFORSEO_LOGIN=... DATAFORSEO_PASSWORD=... node demand.mjs --keywords "a,b,c" \\
      --location 2152 --language es [--out reports/data/demand-YYYY-MM-DD]
  node demand.mjs --seeds "chatbot whatsapp" --location 2152 --language es [--min-volume 10]
  node demand.mjs --suggest "f30" --location 2152 --language es [--min-volume 20]
  node demand.mjs --difficulty "a,b,c" --location 2826 --language en
  node demand.mjs --ranked rival.com --location 2826 --language en [--max-difficulty 20]
  node demand.mjs --from-response reports/data/demand-YYYY-MM-DD.json

Search demand estimates from DataForSEO (Google Ads data, pay per request).

--keywords       Exact phrases to size (up to 1000 per request). --keywords-file reads one per line.
--seeds          Up to 20 seed phrases; returns related keyword ideas with volumes (Google Ads).
--suggest        One seed; returns up to 200 phrases that contain it, with volumes
                 (DataForSEO Labs). Finds the long tail of a niche the buyer names:
                 a portal, a form, a regulation.
--difficulty     Exact phrases (up to 700) with volume and difficulty (DataForSEO Labs).
--ranked         One domain; returns up to 200 phrases it ranks for in this market, by volume,
                 with its position and page (DataForSEO Labs). Use it on the site and on rivals.
                 Phrases the provider treats as synonyms print as one row when the same page ranks.
--max-difficulty With --suggest or --ranked: only phrases at or below this difficulty. Phrases
                 without a difficulty are left out.
--location       DataForSEO location code: 2152 Chile, 2826 United Kingdom, 2840 United States,
                 2484 Mexico, 2724 Spain. Other countries: 2000 + ISO 3166 numeric code.
--language       Language code, for example es or en.
--min-volume     Hide ideas below this monthly volume (default 0).
--out            Path prefix: writes <prefix>.json (raw response) and <prefix>.md.
--from-response  Re-render a saved <prefix>.json without network access.
--dry-run        Print the request and exit without calling the API (no cost).

Volumes are monthly averages over the last 12 months and are estimates. Google Ads rounds
low volumes and returns nothing for many long-tail phrases: an empty volume means "below
what the source reports", never zero demand. Labs modes add difficulty (0 to 100, from the
links of the pages that rank) and the average number of sites linking to those pages. A low
difficulty is not proof of a weak page one: check it with serp.mjs --strength. Credentials come from DATAFORSEO_LOGIN and
DATAFORSEO_PASSWORD (Basic auth) and are never printed. The response reports its cost;
record it in the workspace research log.`;
}

function argValue(name) {
  const index = process.argv.indexOf(name);
  if (index === -1) return null;
  const value = process.argv[index + 1];
  if (value === undefined || value.startsWith("--")) throw new Error(`Missing value for ${name}\n\n${usage()}`);
  return value;
}

const splitList = (value) => (value ?? "").split(",").map((item) => item.trim()).filter(Boolean);

function trend(monthly) {
  const values = (monthly ?? []).map((month) => month.search_volume).filter(Number.isFinite);
  if (values.length === 0) return "";
  return `${Math.min(...values)} to ${Math.max(...values)}`;
}

// Labs nests rows under result[0].items, and ranked keywords one level deeper; flatten both to the Google Ads row shape.
function rowsOf(saved, task) {
  if (!LABS_MODES.has(saved.mode)) return Array.isArray(task?.result) ? task.result : [];
  return (task?.result?.[0]?.items ?? []).map((item) => {
    const data = item.keyword_data ?? item;
    const found = item.ranked_serp_element?.serp_item;
    return {
      keyword: data.keyword,
      search_volume: data.keyword_info?.search_volume,
      cpc: data.keyword_info?.cpc,
      competition: data.keyword_info?.competition_level,
      monthly_searches: data.keyword_info?.monthly_searches,
      difficulty: data.keyword_properties?.keyword_difficulty,
      linkingSites: data.avg_backlinks_info?.referring_main_domains,
      position: found?.rank_group,
      page: found?.relative_url ?? found?.url,
      variantOf: `${data.keyword_properties?.core_keyword ?? data.keyword} ${found?.url ?? found?.relative_url}`,
    };
  });
}

const SOURCES = {
  suggest: "DataForSEO Labs (Google), phrases containing the seed",
  difficulty: "DataForSEO Labs (Google), exact phrases",
  ranked: "DataForSEO Labs (Google), phrases the domain ranks for",
};

export function render(saved) {
  const task = saved.response?.tasks?.[0];
  const rows = rowsOf(saved, task);
  const source = SOURCES[saved.mode] ?? "DataForSEO Google Ads";
  const labs = LABS_MODES.has(saved.mode);
  const ranked = saved.mode === "ranked";
  const minVolume = saved.minVolume ?? 0;
  const out = [
    `# Search demand (${ranked ? `ranked: ${saved.keywords[0]}` : saved.mode}): location ${saved.location}, language ${saved.language}`,
    "",
    `Fetched: ${saved.fetchedAt}. Source: ${source}, monthly average of the last 12 months. Estimates.`,
    `Cost reported: ${saved.response?.cost ?? task?.cost ?? "unknown"} USD. Task status: ${task?.status_code ?? "n/a"} ${task?.status_message ?? ""}`.trim(),
    "",
  ];
  if (saved.response?.status_code && saved.response.status_code !== 20000) {
    out.push(`Request failed: ${saved.response.status_code} ${saved.response.status_message ?? ""}`, "");
  }
  const columns = ["Keyword", "Monthly searches", ...(labs ? ["Difficulty", "Sites linking to ranking pages"] : []), ...(ranked ? ["Position", "Page"] : []), "CPC (USD)", "Competition", "12-month range"];
  out.push(`| ${columns.join(" | ")} |`);
  out.push(`| ${columns.map(() => "---").join(" | ")} |`);
  const sorted = [...rows]
    .filter((row) => EXACT_MODES.has(saved.mode) || (row.search_volume ?? 0) >= minVolume)
    .sort((a, b) => (b.search_volume ?? -1) - (a.search_volume ?? -1) || String(a.keyword).localeCompare(String(b.keyword)));
  const variants = new Map();
  if (ranked) for (const row of sorted) variants.set(row.variantOf, (variants.get(row.variantOf) ?? 0) + 1);
  for (const row of sorted) {
    const count = ranked ? variants.get(row.variantOf) : 1;
    if (count === 0) continue;
    if (ranked) variants.set(row.variantOf, 0);
    const volume = Number.isFinite(row.search_volume) ? row.search_volume.toLocaleString("en-US") : "below reported threshold";
    const cpc = Number.isFinite(row.cpc) ? row.cpc.toFixed(2) : "";
    const extra = [
      ...(labs ? [row.difficulty ?? "unknown", Number.isFinite(row.linkingSites) ? row.linkingSites.toFixed(1) : "unknown"] : []),
      ...(ranked ? [row.position ?? "", row.page ?? ""] : []),
    ].map((value) => ` ${value} |`).join("");
    out.push(`| ${String(row.keyword).replaceAll("|", "/")}${count > 1 ? ` (+${count - 1} variants)` : ""} | ${volume} |${extra} ${cpc} | ${row.competition ?? ""} | ${trend(row.monthly_searches)} |`);
  }
  if (EXACT_MODES.has(saved.mode)) {
    const returned = new Set(rows.map((row) => String(row.keyword).toLowerCase()));
    const missing = (saved.keywords ?? []).filter((keyword) => !returned.has(keyword.toLowerCase()));
    if (missing.length > 0) out.push("", `Not returned by the source (no reported volume): ${missing.join(", ")}`);
  }
  return `${out.join("\n").trim()}\n`;
}

async function main() {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log(usage());
    return;
  }
  const fromResponse = argValue("--from-response");
  if (fromResponse) {
    process.stdout.write(render(JSON.parse(await readFile(fromResponse, "utf-8"))));
    return;
  }

  const keywordsFile = argValue("--keywords-file");
  const fileKeywords = keywordsFile ? (await readFile(keywordsFile, "utf-8")).split("\n").map((line) => line.trim()).filter(Boolean) : [];
  const keywords = [...splitList(argValue("--keywords")), ...fileKeywords];
  const seeds = splitList(argValue("--seeds"));
  const suggest = splitList(argValue("--suggest"));
  const given = [["volume", keywords], ["ideas", seeds], ["suggest", suggest], ["difficulty", splitList(argValue("--difficulty"))], ["ranked", splitList(argValue("--ranked"))]].filter(([, items]) => items.length > 0);
  if (given.length !== 1) throw new Error(`Pass exactly one of --keywords, --seeds, --suggest, --difficulty or --ranked.\n\n${usage()}`);
  const [[mode, list]] = given;
  if (list.length > MODES[mode].limit) throw new Error(`${MODES[mode].flag} accepts at most ${MODES[mode].limit} per request.`);
  const maxDifficulty = argValue("--max-difficulty");
  if (maxDifficulty !== null && !(Number(maxDifficulty) >= 0)) throw new Error("--max-difficulty takes a number from 0 to 100.");
  if (maxDifficulty !== null && mode !== "suggest" && mode !== "ranked") throw new Error("--max-difficulty works with --suggest or --ranked.");

  const location = Number(argValue("--location") ?? 2840);
  const language = argValue("--language") ?? "en";
  const task = { location_code: location, language_code: language };
  if (mode === "suggest") Object.assign(task, { keyword: list[0], limit: 200, include_seed_keyword: true, order_by: ["keyword_info.search_volume,desc"] });
  else if (mode === "ranked") Object.assign(task, { target: list[0].replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, ""), limit: 200, item_types: ["organic"], order_by: ["keyword_data.keyword_info.search_volume,desc"] });
  else task.keywords = list;
  if (maxDifficulty !== null) task.filters = [[`${mode === "ranked" ? "keyword_data." : ""}keyword_properties.keyword_difficulty`, "<=", Number(maxDifficulty)]];
  if (mode === "ideas") task.sort_by = "search_volume";
  const request = { endpoint: MODES[mode].endpoint, body: [task] };
  if (process.argv.includes("--dry-run")) {
    console.log(JSON.stringify(request, null, 2));
    return;
  }

  const login = process.env.DATAFORSEO_LOGIN;
  const password = process.env.DATAFORSEO_PASSWORD;
  if (!login || !password) throw new Error("DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD are not set. Without them, demand stays directional (Search Console rows, live results, autocomplete).");
  const response = await fetch(request.endpoint, {
    method: "POST",
    headers: { authorization: `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`, "content-type": "application/json" },
    body: JSON.stringify(request.body),
  });
  const payload = response.ok ? await response.json() : { status_code: response.status, status_message: `HTTP ${response.status}` };

  const saved = {
    fetchedAt: new Date().toISOString(),
    mode,
    location,
    language,
    keywords: list,
    minVolume: Number(argValue("--min-volume") ?? 0),
    response: payload,
  };
  const text = render(saved);
  const out = argValue("--out");
  if (out) {
    await writeFile(`${out}.json`, `${JSON.stringify(saved)}\n`);
    await writeFile(`${out}.md`, text);
    console.error(`Wrote ${out}.json and ${out}.md`);
  }
  process.stdout.write(text);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
