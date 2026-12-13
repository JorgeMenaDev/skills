# Search Console Opportunity Workflow

Use for Search Console work beyond the data pack: drops, cannibalisation, indexing and CTR diagnosis. Start from the data pack (`scripts/review-data.mjs`) before hand-rolling analysis.

## Data Window

Use adjacent 28-day windows for weekly reviews with a trailing 90-day overlap check. Use calendar months for scoreboards. Record the exact date range and property. GSC retains 16 months of data and lags ~2 days behind real time.

## Credential Discovery (before any OAuth)

Do not initiate an OAuth flow until you have checked, in order, whether access already exists:

1. `--credentials-dir` / `GSC_CREDENTIALS_DIR` — a credential-home directory with file-shaped `client_secret.json` + `token.json`. Preferred: credentials live in the profile's/agent's credential home outside the target repo.
2. `GSC_*` env vars — `GSC_ACCESS_TOKEN` (one-off) or `GSC_CLIENT_ID`/`GSC_CLIENT_SECRET`/`GSC_REFRESH_TOKEN` (repeatable).
3. Prior exports — reuse existing exports in `.seo/reports/data/` for read-only analysis without any fetch.
4. Site registry — if the target has a site→property→credential registry, read it for the property string and credential location.

Only when all four miss do you initiate OAuth (Safe Helper Flow below). Store the result in the credential home, not the repo's `.env.local` (`.env.local` remains a fallback for standalone use).

## Property String Forms

`--site` accepts both GSC property forms; use the one that matches the verified property, or the request 403s:

- `sc-domain:example.com` — domain property (all subdomains + protocols).
- `https://example.com/` — URL-prefix property (exact origin, trailing slash).

## CLI Pipeline

Primary operating loop (Node >= 18; auth setup below):

1. `node "$SKILL_DIR/scripts/gsc-oauth.mjs" --help` — review the one-time auth options before writing into a credential home or ignored env file. Never print token values.
2. `node "$SKILL_DIR/scripts/gsc-fetch.mjs" --site https://example.com/ --start 2026-01-01 --end 2026-03-31 --output "$SITE_WORKSPACE/reports/gsc-2026-03-31.json"` — exports `query,page` rows, paginating past the 25k-row API cap. Use `--dimensions page` for page-dimensional metrics; this avoids summing query rows that omit anonymized queries, but Search Console still exposes top rows rather than a guaranteed-complete dataset.
3. `node "$SKILL_DIR/scripts/review-data.mjs" --site <property> --brand "acme,acme app"` — the data pack: totals, lanes, top pages, pages losing clicks, and non-brand queries flagged `page 1, low CTR`, `page 2`, `split across N pages` or `new`. Always pass `--brand` with known branded terms. On early-stage sites, lower `--min-impressions` to fit the data.

Review every generated row before merging; opportunity output is not a full prioritization model. Save opportunity results to a dated report shaped as:

```md
# GSC opportunity report - YYYY-MM-DD
Scope: property, date range, data source, branded terms excluded (`--brand`)
## Page 2 goldmine       | Query | Page | Clicks | Impressions | CTR | Avg position | Intent | Current fit | Action | Impact | Time-to-result |
## CTR fixes             | Page | Main query | Impressions | CTR | Expected CTR (band) | Avg position | Title/meta issue | New title | New meta | Impact |
## Money page mapping    | Query | Buyer stage | Current page | Ideal page | Existing/new | Risk | Next action |
## Cannibalization       | Query | Competing URLs | Impression split | Strongest URL | Weak URL action | Internal-link fix |
## 30-day sprint         | Week | Work | Exact changes | Verify |
```

## Weekly opportunities

Use `--opportunities` on the rolling 28-day pack. It adds one trailing 90-day query/page export ending on the same day. Keep calendar scoreboards separate. Read the query coverage first. These are visible rows, so missing searches and missing outcomes stay unknown.

- **Breakouts** use all observed non-brand query/page rows across URLs. First seen means at least 50 impressions with no prior row. Rising means at least 75 and triple a positive prior count. Check previous clicks and impressions, country and buyer job before acting. Empty or capped windows disable comparisons.
- **Page priorities** sum impressions from query/page pairs at average positions 5–20 with at least 30 impressions each. Include the most visible URL for each breakout even outside that band. Its strongest qualifying query can sit outside the band. Size the whole page from page-only data.
- **Persistent overlap** requires at least 100 visible impressions in 90 days and the same two or more URLs each taking at least 15% in both windows and in that overlapping 90-day period. The ordinary split flag is a lead. Protect a URL taking at least 85% of observed clicks at average position 2.5 or better, checking the current window before the 90-day fallback. Verify the pages serve the same buyer job and document lost clicks or qualified outcomes before changing internal links or proposing consolidation. Preserve distinct intent and paused lanes. Missing, mismatched or capped history leaves persistence unknown.

Save a private page map beside the pack using exact URLs, matching property, inclusive dates and one counting rule from the outcome owner. Label estimates. Use `null` for unavailable attribution and 0 only for a measured zero. Never allocate page outcomes to queries.

```json
{
  "site": "sc-domain:example.com", "start": "2026-11-13", "end": "2026-12-10",
  "metric": "qualified organic signups", "source": "CRM by landing page",
  "pages": {
    "https://example.com/pricing": { "fit": "buyer", "outcomes": 2 },
    "https://example.com/guide": { "fit": "support", "outcomes": null }
  }
}
```

Replay with `node "$SKILL_DIR/scripts/review-data.mjs" --from-raw pack.json --brand "acme" --page-evidence pages.json`. Rank buyer pages before support, unclassified and hold. Within a group prefer positive outcomes, then qualifying impressions, then breakout impressions on that URL. Never promote a held page on volume. An older pack can show breakouts without confirming overlap.

Adapted from the [Illyism Search Console workflow](https://github.com/Illyism/seo-skills/blob/8611e46c9252823953d743c0ba5dc55e9d8c4649/seo/google-search-console/SKILL.md). Thresholds are review heuristics.

## Analysis Rules

- Split branded vs non-branded before diagnosing CTR. Branded queries dominate high-impression lists and skew averages.
- Judge CTR against position-banded baselines (roughly 25%+ at position 1 falling to under 2% by positions 8-10), never a flat threshold.
- Impressions up + clicks down is a symptom, not a cause. Possible explanations include query mix, rank/CTR change, and SERP composition (including AI features). Standard Performance data includes AI-surface activity but cannot attribute the divergence; require query/page/SERP evidence before rewriting titles or claiming AI causality.
- Annotate known Google core-update dates when interpreting deltas.
- For programmatic single-URL checks, the URL Inspection API exists; keep its use bounded (see Bounded Indexing Requests).
- Read a page through the queries that bring its clicks. A page's average position can look like page 1 while its real target sits on page 5.
- The pack's flags pick rows to inspect: non-brand queries at position 3 to 20, high impressions with low CTR, pages down 30%, new queries, 7+ word queries. Two more need judgment: a query the page does not target, and a query whose intent the page does not serve.
- Before rewriting a flagged page, skip it if it changed in the last 90 days or is under two months old. It has not settled yet.

## Diagnosis: Traffic Or Ranking Drops

Route here when traffic or rankings dropped ("my traffic dropped", "why did we lose rankings"). Characterize the drop before touching anything:

1. Split branded vs non-branded (see Analysis Rules). A branded-only drop is a brand/PR/demand problem, not organic decay — do not rewrite titles for it.
2. Impressions up + clicks down → test competing hypotheses: query mix, average-position change, snippet/title fit, and SERP composition. A live SERP sample or dedicated Generative AI export may support an AI-feature hypothesis; standard Performance alone does not.
3. Impressions and positions down across many queries at once → suspect a Google core update; annotate known core-update dates inside the window before attributing to on-site changes.
4. Specific URLs 404/redirect/noindex, dropped from the sitemap, or newly blocked by robots/CDN → technical regression; verify indexability and the deploy/CDN history.
5. Content-engine articles stopped deploying or the sitemap broke → follow `references/content-engine-webhooks.md`.

Exit: the drop is characterized as branded/non-branded + SERP-feature/AI-Overviews vs core-update vs technical regression, with evidence, and the next action is a review candidate.

## Preserve history

At first baseline save the available [16 months](https://support.google.com/analytics/answer/10737381) through the last final day with `gsc-fetch.mjs --dimensions date`. Save a separate `--scope generativeAi --dimensions date` export starting no earlier than [18 May 2026](https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms). Keep both under dated `reports/data/` paths and add each closed month at scoreboard time. Check property, returned dates, missing days and caps before comparison. Daily totals preserve trends only. Retain relevant page exports separately.

## Google Generative AI Surfaces

- **Generative AI Performance report**: in every property since 31 Aug 2026 (Google's help page, read 12 Nov 2026). A site with too few AI impressions sees no report. It counts impressions in AI Overviews and AI Mode by page, country, date and device, with chart and table export. Since 9 Dec 2026 the API returns the same data: `gsc-fetch.mjs --scope generativeAi` (clicks, impressions and CTR, no position; group by date, page, country or device, never query). On acredix.cl it held 32% of Google clicks from 12 Nov to 11 Dec 2026, which overall totals hide. Read it beside the overall rows before calling a page's fall. The scope combines surfaces, so a change alone cannot identify a particular AI Overview citation. [Official report documentation](https://support.google.com/webmasters/answer/16984139)
- **Search generative AI control**: rollout-limited (June 2026) and owner-operated under Search Console Settings. Include/exclude can inherit from a parent property. It governs eligibility for specified Search generative features; it is not a ranking lever, does not control ordinary Search, and does not control model training (Google-Extended is separate). Any change is an authenticated human/admin mutation requiring explicit approval and before/after evidence. [Official control documentation](https://support.google.com/webmasters/answer/16908024)
- Keep three evidence states distinct: standard Performance (combined totals), the Generative AI scope (API or report export: AI clicks and impressions), and unsupported inference (no causal claim).

## Matrices To Produce

The analyzer drafts the first three; Money Page Mapping is judgment work — build it manually.

### Page 2 Goldmine

Queries with average position 11-20 and meaningful impressions. Columns:

`query`, `page`, `clicks`, `impressions`, `CTR`, `avg position`, `intent`, `current page fit`, `action`, `impact`, `time-to-result`.

Actions should include exact title/H1/meta/internal-link/content changes where possible.

### CTR Fixes

Non-branded pages underperforming their position band's expected CTR. Columns:

`page`, `main query`, `impressions`, `CTR`, `expected CTR (band)`, `avg position`, `current title`, `current meta`, `new title`, `new meta`, `expected impact`.

### Cannibalization

Queries where multiple URLs split impressions. Columns:

`query`, `competing URLs`, `impression split`, `strongest URL`, `weak URL action`, `internal-link fix`, `canonical/noindex decision if any`.

### Duplication Evidence

String-level similarity between keywords or titles is a hypothesis that justifies investigation, never a finding and never on its own a consolidation decision. The observed evidence for a competing-pages problem is measured GSC query-overlap: two or more URLs each capturing a material share of one query's impressions, as the cannibalization table above reports.

Near-duplication is not by itself a policy violation — Google: "Some duplicate content on a site is normal and it's not a violation of Google's spam policies." The determinant is why the pages exist, not how similar they are; incidental duplication canonicals away, while deliberately generated query-variant pages are a doorway/scaled-content-abuse exposure judged at site level on the articles (`references/content-ops.md`).

No usable third-party similarity threshold exists — Ahrefs does not use SERP overlap, Semrush documents the mechanism but no number, and the widely-cited "3 of top 10" figure has no primary source. Any threshold adopted locally is a local hypothesis, never an industry standard.

### Money Page Mapping

Map important queries to the page that should rank. Columns:

`query`, `buyer stage`, `current ranking page`, `ideal page`, `existing/new`, `cannibalization risk`, `next action`.

## Rules

- Use the GSC API when available; otherwise export from the Search Console UI, run the analyzer on that export, and document the limitation.
- Prefer refresh-token auth for repeatable runs (`GSC_CLIENT_ID`, `GSC_CLIENT_SECRET`, `GSC_REFRESH_TOKEN`); use `GSC_ACCESS_TOKEN` for one-off runs.
- Do not request indexing until a real improvement has shipped or a new important URL exists.
- For fresh properties with little/no data, log the baseline and schedule the first useful review.

## Beyond Google

Verify the site in Bing Webmaster Tools and enable IndexNow. Bing's index feeds several AI assistants, so this is cheap answer-engine coverage.

## GSC Notification Triage

When Search Console sends an indexing or coverage email, start from the example URLs instead of the email subject. Record the GSC report date separately from the investigation date because indexing reports can lag.

| GSC reason | Example URL | First detected | Last crawled | Live chain | Canonical | Sitemap | Decision | Next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

Treat `Page with redirect` as benign when the example is intentional protocol or host canonicalization, such as `http://` to `https://`, and the final URL returns `200` with the expected canonical. Do not click `Validate fix` for intentional redirects unless the redirect chain changed unexpectedly.

## Post-release indexing

Record the deployment time and commit. For 1–10 public HTTPS URLs expected to be self-canonical on one origin, use the read-only credential home. If only the UTC release date is known, use the next UTC midnight and label the conservative cutoff.

```bash
node "$SKILL_DIR/scripts/inspect-release.mjs" --site sc-domain:example.com --after 2026-12-01T14:00:00Z https://example.com/pricing
```

Save the JSON beside the bet. Check HTTP 200, no detected noindex, a single declared head canonical and exact membership in `/sitemap.xml` (or `--sitemap`, one level of up to 20 same-origin XML child maps). Confirm a post-release crawl, PASS and both indexed canonicals on the intended URL. Unknown results or an older crawl need a recheck at the next review. Investigate mismatches alongside the rendered page, robots and internal links. This reads the indexed version and live HTML separately. It never submits URLs or proves that a particular edit affected results.

## Bounded Indexing Requests

Manual URL Inspection requests are an exception, not a discovery strategy. Use them only when all are true:

- GSC shows a bounded list of public important URLs, not a large batch.
- The URLs are live, indexable, and sitemap-listed or have a crawl path.
- A real improvement just shipped that affects their crawlability, internal links, content quality, canonical state, or indexability.
- Each submitted, skipped, or blocked URL is logged in a dated `.seo/reports/gsc-indexing-YYYY-MM-DD.md` report.

For ordinary pages, the Search Console URL Inspection API is inspection-only: it can inspect the indexed version but cannot run a live test or request indexing. Request indexing through the authenticated Search Console URL Inspection UI using the available browser/computer-use lane. The Google Indexing API is restricted to eligible `JobPosting` pages and livestream pages using `BroadcastEvent` inside `VideoObject`; never use it to submit ordinary SEO pages.

A request does not guarantee indexing, and repeated requests do not improve priority. Missing UI access or an ineligible submission method blocks only the optional request when the URL is otherwise live, indexable, sitemap-listed, and internally linked. Log the decision and continue with scalable discovery from sitemap, internal links, and content quality.

Official boundaries: [URL Inspection API](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect), [Indexing API eligibility](https://developers.google.com/search/apis/indexing-api/v3/using-api).

## No-Mutation Validation

For read-only runs:

- Use existing `.seo` GSC reports, public sitemap/robots/status checks, and repo evidence.
- Do not configure OAuth, request exports, inspect private GSC pages, click URL Inspection, or request indexing.
- Mark query/page opportunity work as `partial` when no current GSC rows are already available.

## Repeatable API Auth Setup

Use this only when the user already has Google Cloud/Search Console access and agrees to configure API auth. Never print credential values.

1. Create or select a Google Cloud OAuth client that is allowed to request `https://www.googleapis.com/auth/webmasters.readonly`.
2. Generate a refresh token through the OAuth consent flow for the account that can access the property.
3. Store the values in the profile's/agent's credential home outside the target repo — a directory with file-shaped `client_secret.json` + `token.json`, read via `--credentials-dir` / `GSC_CREDENTIALS_DIR`. For standalone use, a local ignored env file (`.env.local`) with `GSC_CLIENT_ID`, `GSC_CLIENT_SECRET`, `GSC_REFRESH_TOKEN` remains a fallback.
4. Run step 2 of the CLI pipeline.

If the OAuth refresh fails, report only the HTTP status and the likely setup issue. Do not paste token endpoint response bodies into chat, reports, commits, or issues.

### Safe Helper Flow

When a Google OAuth client already exists, use the helper instead of manually pasting token responses:

```bash
GSC_CLIENT_ID=<client-id> node "$SKILL_DIR/scripts/gsc-oauth.mjs" --print-auth-url
```

Open the URL, grant Search Console read-only access, then copy only the `code` query parameter from the redirect URL. Exchange it into a credential home (preferred) — `client_secret.json` supplies the client, and the helper writes `token.json`:

```bash
node "$SKILL_DIR/scripts/gsc-oauth.mjs" --credentials-dir <creds-dir> --code <returned-code>
```

Or, for standalone use, into a repo-ignored env file:

```bash
GSC_CLIENT_ID=<client-id> GSC_CLIENT_SECRET=<client-secret> node "$SKILL_DIR/scripts/gsc-oauth.mjs" --code <returned-code> --output .env.local
```

The credential-home path writes `<creds-dir>/token.json`; the env-file path writes `GSC_CLIENT_ID`, `GSC_CLIENT_SECRET`, and `GSC_REFRESH_TOKEN`. Both print only the file path (0600). Use `--force` only when intentionally replacing a previous token file.
