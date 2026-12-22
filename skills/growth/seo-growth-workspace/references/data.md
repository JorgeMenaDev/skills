# Data

Where evidence comes from, what each source can and cannot say, and what it costs. Scripts live in `$SKILL_DIR/scripts/`, need Node 18+ (`render-check.mjs` also needs the `agent-browser` CLI), and document themselves with `--help`.

| Need | Command | Source and limits | Cost |
| --- | --- | --- | --- |
| Weekly or monthly data pack | `review-data.mjs` | Search Console, final data including the Google AI subset for both windows where available. Withholds anonymized queries: the pack prints query-row coverage | Free |
| Weekly opportunity review | `review-data.mjs --opportunities` and offline `--page-evidence` | [Two 28-day windows and one trailing 90-day export](search-console.md#weekly-opportunities) | Free |
| Changed self-canonical pages | `inspect-release.mjs` | [Live HTML, sitemap and indexed version](search-console.md#post-release-indexing) | Free |
| Any other Search Console cut | `gsc-fetch.mjs` (any dimensions, filters; `--scope generativeAi` for AI Overview and AI Mode clicks, by date, page, country or device) | Same. Page with device or country drops rare rows: laborix.cl 19 Oct to 11 Nov held 13,006 impressions by page and 5,233 by page and device, and one page fell from 850 to 10. Size a page by page alone; compare devices only on pages with hundreds of impressions | Free |
| First-time Search Console auth | `gsc-oauth.mjs` | Google OAuth, `webmasters.readonly` | Free |
| What a reader sees on a published page | `render-check.mjs` (needs the `agent-browser` CLI) | A real browser at desktop and 390 px phone: broken images, missing same-origin files, overflow, tables wider than their box, H1 count; full-page screenshots to look at. Cannot judge copy or design: someone must look | Free |
| Where a site ranks right now | `serp.mjs` (`DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD`) | DataForSEO Google results for one query, country, language and device at one moment. `--pages 3` reaches position 30; keep it there, since a deeper sample writes an impression into Search Console. Another source can see a different page: let the page's Search Console row judge a fall. It asks DataForSEO to resolve `google.com/goto` links (`resolve_poisoned_results`); without that, from mid-November 2026 most organic results were goto links and the site read as absent. A file saved before the flag warns when over 30% of a query's organic results are goto links | Pay per query, by depth |
| Where a business shows on Maps | DataForSEO `serp/google/maps/live/advanced` with `location_coordinate: "lat,lng,14z"` at the target place ([local-seo-gbp.md](local-seo-gbp.md), geo-grid) | One sample per point and moment. Record coordinates, zoom, device and place ID; Maps and the local pack in Google results are separate surfaces | Pay per query |
| How many people search a phrase | `demand.mjs` (`DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD`): `--keywords` sizes phrases, `--seeds` finds related ideas, `--suggest` finds phrases containing a seed | DataForSEO Google Ads volumes and Labs suggestions: 12-month averages, estimates, empty for much of the long tail | Pay per request; the response states the cost |
| How hard a phrase looks | `demand.mjs --difficulty` for exact phrases; `--suggest` and `--ranked` show it too | DataForSEO Labs, 0 to 100, from the links of the pages that rank. Many niche and Spanish phrases read 0 whoever holds page one, so confirm with `serp.mjs --strength` | About US$0.02 a request |
| How strong the sites on page one are | `serp.mjs --strength` | DataForSEO rank from 0 to 100, by links. 0 means few or no known links. One sample: sites move in and out of page one between runs. Compare only with other DataForSEO ranks, never Ahrefs DR | About US$0.03 a run on top of the checks |
| Read a competitor's or a platform's page, or research a topic | Firecrawl (`FIRECRAWL_API_KEY`; MCP tools `firecrawl_search`, `firecrawl_scrape`, or the CLI): `npx -y firecrawl-cli@latest scrape <url> --only-main-content`, `npx -y firecrawl-cli@latest search "<query>" --sources web --limit 5` | Clean page text and web results. Not a ranking check: results carry no Google position for a country and language, so use `serp.mjs` for that | 1 credit a page; about 2 credits a 5-result search |
| Is interest rising, and where | Firecrawl Alexandria Trends (`FIRECRAWL_API_KEY`): `npx -y firecrawl-cli@latest scrape firecrawl-trends/trends/interest_over_time --options '{"geo":"CL","keywords":["…"],"time":"today 5-y"}' --json`; also `interest_by_region`, `related_queries` | Google Trends: a relative 0-100 scale per set of up to 5 terms. Niche phrases come back mostly empty week to week, so read multi-year direction and regions, never volume | 5 credits a call |
| How big a competitor's whole site is | Alexandria Similarweb: `scrape similarweb/web/traffic --options '{"domain":"…","start_date":"YYYY-MM","end_date":"YYYY-MM","country":"ww","web_source":"total","metrics":"visits"}'`. `find-tools --options '{"providers":["similarweb"],"level":"tools","expand":["options"]}'` lists the other tools free | Estimate: one month, all channels, subdomains included (app logins count), so it is not organic traffic. On a site with about 200 observed sessions a month it read 4 times higher (2026-10) | 110 credits a metric; channel split 550 a row |
| Technical crawl | `DO_NOT_TRACK=1 npx -y seo@0.2.40 report --url <origin> --actions-only --json` | [iannuttall/seo](https://github.com/iannuttall/seo) crawler, about 100 pages by default: broken and orphan links, metadata, indexability, structured data. No login needed | Free |
| Release SEO regression diff | `seo-diff.mjs` (`snap`, `check`, `diff`; `--dist` or `--urls`) | Baseline snapshot and diff of status, canonical, `noindex`, title, H1, JSON-LD types, `robots.txt` per-agent rules, sitemap count, and `robots.txt` vs rendered CSS/JS/image assets (RFC 9309). Exits 1 on `Fix now`; never auto-rebaselines | Free |
| Visits on a Vercel-hosted site without Search Console | Vercel REST `GET /v1/query/web-analytics/{visits,events}/{aggregate,count}` with the team token | Vercel Web Analytics: visitors, pages, referrers, countries, devices, custom events. Pro keeps 366 days; UTM breakdowns need Web Analytics Plus. No queries or rankings | Free |
| Who links to a site | DataForSEO Backlinks API (`DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD`): `backlinks/summary/live`, `backlinks/backlinks/live` with `mode: one_per_domain`, `backlinks/referring_domains/live` | Third-party index. A null result means no coverage, not a verified zero. Raw counts include spam: read [backlinks-entity.md](backlinks-entity.md) | About 2 cents a call |
| What the site or a rival ranks for | `demand.mjs --ranked <domain>` | DataForSEO Labs, top 200 phrases by volume in one market and language. Positions are the provider's last sample: Search Console decides for our own site | About US$0.04 a request |
| Can an agent find and sign in to the MCP server | `agent-discovery.mjs --mcp <endpoint> --site <origin> --registry-name <name> --save <file>` | One unauthenticated initialize and public metadata reads. Discovery only: it never signs in, registers a client or proves a task works | Free |
| Search outcomes | Product analytics; PostHog through the Organic Outcome Bridge in [conversion.md](conversion.md) | Landing-page level, never per query | Free |
| What Microsoft AI answers cite | Bing Webmaster Tools, AI Performance: CSV export from the UI, no API | Total Citations, Average Cited Pages (unique pages per day), Page-level Citation Activity, and Grounding Queries (the phrases the AI searched to retrieve cited pages, not what users asked). Microsoft surfaces only: Copilot, Bing AI summaries, some partner integrations. A sample of citation activity, with no placement or rank. Public preview since 2026-02-10 | Free |
| AI answers | Browser observation panel in [ai-search-visibility.md](ai-search-visibility.md) | One sample per prompt, engine and moment | Free, slow |

The `seo` CLI can also run its Search Console reports (quick wins, page-two pages, before and after measurement) once it has its own Google login (`seo start`). Pin the version when you use it, and keep `DO_NOT_TRACK=1` so it sends no telemetry.

Search Console auth also accepts full JSON in `GSC_SERVICE_ACCOUNT_JSON` or `service-account.json` in `GSC_CREDENTIALS_DIR`; grant that service account access to the property.

## Without paid keys

No DataForSEO: check rankings in a clean browser session for the target market and record query, country, language and time. Without it, demand for phrases the site does not rank for stays directional (Google autocomplete, People Also Ask, competitor pages). Label it directional; it still counts as outside discovery and lowers the candidate's confidence rather than excluding it.

## Research log

Append every paid lookup to `research.md`: date, tool, inputs (market, language, phrases), cost, saved file, one-line verdict. Before a paid lookup, reuse any entry under 30 days old with the same inputs.

## Reading Search Console honestly

- Final data lags two to three days; `review-data.mjs` ends its window three days back by default.
- Query rows cover only part of the clicks. Brand and non-brand splits describe those rows, not the whole site.
- Average position is an impression-weighted mean across queries and days, not a rank.
- Compare like dates: equal windows with the same weekday mix, and the same calendar dates last year for a seasonal business.
- A URL missing from an export is not proof it is deindexed; check it live or with URL Inspection.
