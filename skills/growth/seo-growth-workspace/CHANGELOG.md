# Changelog

## 9.22.1

- `gsc-fetch.mjs` and `review-data.mjs` repeat a Search Console query up to three times when Google answers 429 or a 5xx, waiting 1, 3 and 9 seconds. Other errors still stop at once. Why: on 29 Dec 2026 a single passing 500 dropped a whole site from the daily data pack, on the busiest search day of its year.

## 9.22.0

- The evidence brief for a new or materially revised page reads what already ranks, including transcripts of ranking videos, and its information gain must name a gap found there. Corrections, required removals and queries with no readable results have their own route. Why: the brief asked for a page's unique contribution but never for a comparison with page one. The idea comes from an SEO post reviewed on 23 Dec 2026 that reports no results for it.

## 9.21.1

- `serp.mjs` refuses a `--domain` that is a full web address, before any paid request. Why: the 9.21.0 check found that `https://example.com/` ran the paid lookups and then reported the site as absent. It also refuses `--flag=value`, which it used to ignore, and matches a domain typed in capitals.

## 9.21.0

- The monthly outside-demand check can end in up to five [rankable keywords](references/content-ops.md#rankable-keywords): volume, difficulty, who ranks and the first fix, after a buyer, page-one and owner-decision filter. Why: a "good volume, low difficulty" prompt tried on three sites on 22 Dec 2026 offered "gmail crear cuenta" to a chatbot product, scored "instagram mcp" at difficulty 0 while GitHub and Meta held page one, and led with hill pages the owner holds back for a safety check.
- `demand.mjs` shows keyword difficulty, which it used to drop from data already paid for. New `--ranked <domain>` lists what a site or rival ranks for, `--difficulty` sizes exact phrases, and `--max-difficulty` narrows long lists.
- `serp.mjs --strength` scores each ranking site against the domain. The script now reports its cost and labels forum and video results `unknown site` instead of printing a made-up host.

## 9.20.0

- New `scripts/agent-discovery.mjs` checks what an MCP client sees without credentials: the 401 challenge, protected-resource metadata at the path-suffixed and root well-known URLs, PKCE and dynamic registration on the sign-in server, `llms.txt` links and the official MCP Registry's latest remote. Why: on 17 Dec 2026 andypartner.com served the path-suffixed metadata but 404 at the root, so a client that tries only the root could not sign in, and no review step caught it.
- `seo-diff.mjs check` flags hreflang sets without a self reference or a return link, and lists targets missing from the snapshot as unknown. Why: the 19 Dec 2026 Andy crawl of 213 pages found an English page served outside the sitemap, which the previous check passed silently.
- After an attribution release, report each field's coverage on outcome events by signup path, and keep fewer than 10 events as a sample. Why: after Andy's 14 Dec 2026 entry-page release, 1 of 2 web signups carried the field, and no step asked for its coverage.

## 9.19.0

- Check what assistants tell buyers alongside referral traffic. Record which answers were observable, compare claims across languages and terms, and trace each affected landing page to a measurable outcome.
- Distinguish Google Business Profile campaign links and other UTM-tagged links from plain paths in Search Console reports without printing parameter values.

## 9.18.0

- Give each independent reason to use a product its own route through search and conversion. Show how the parts work together as an option. Measure the first useful result separately from payment and retention.

## 9.17.1

- Check for a carried-over draft before each AI prompt and verify what was sent. Keep invalid attempts visible and out of the results.

## 9.17.0

- Check personalization before sampling AI answers. Keep independent discovery separate from branded, personalized and uncertain observations.
- Count cited pages once per answer. Show repeat citations and coverage across questions separately, verify what each source says and choose a realistic next step.
- Let buyer requirements decide which products appear in comparisons and when a competitor wins.
- Find short buying questions in each market's language alongside customer objections and public reviews. Keep generated ideas separate from observed demand.

## 9.16.0

- A site name starts a weekly review. A thorough analysis maps product surfaces, languages, intents and uncovered demand before selecting work.
- Check named owner decisions for changes. Review the affected choices before updating the snapshot. Keep unchanged evidence and separate positioning from release permission.
- Compare lanes from both windows, flag partial exports and check weekly HTML pages with the release parser. Missing or conflicting canonicals and crawler noindex directives require attention.
- Close each site's last complete month in its weekly review. Explicit portfolio requests still produce a hub scoreboard.

## 9.15.0

- Weekly reviews surface first-seen and rising searches, rank pages by buyer fit and dated outcomes, and check recurring URL overlap over 90 days. Older saved packs still replay.
- Compare live pages and sitemap membership with Google's last crawl and selected canonical after a release.

## 9.14.0

- Review and monthly packs show Google AI clicks, impressions and share of the property's clicks for both windows. Older saved packs still replay. A missing AI report leaves overall results usable.
- Capture a baseline before AI visibility work, preserve daily history and check assistant entry tags alongside referrers. Keep provider metrics, sessions and qualified outcomes separate.

## 9.13.0

- `gsc-fetch.mjs --scope generativeAi` reads AI Overview and AI Mode clicks and impressions through the Search Console API (added by Google on 9 Dec 2026; data from 18 May 2026). It refuses `query` and `searchAppearance` dimensions before calling, since Google answers 400 for them. `search-console.md` drops the 12 Nov note that the API had no AI rows. Why: on acredix.cl, AI features brought 380 of 1,179 Google clicks from 12 Nov to 11 Dec 2026, and growth triage could not see them (12 Dec 2026).

## 9.12.0

- New `scripts/seo-diff.mjs` (zero-dep Node 18+): snapshots status, canonical, robots/`noindex`, title, H1, description, JSON-LD `@type` sets, hreflang, internal links, `robots.txt` rules per user agent, sitemap URL count, and same-origin rendered CSS/JS/image assets checked against `robots.txt` (RFC 9309), in both built-HTML (`--dist`) and live (`--urls`) modes. `diff` exits 1 on `Fix now` regressions and never overwrites the baseline automatically. Inspired by `RomeoSEO/seo-change-monitor` (MIT). Why: Acredix's redesign PRs checked built HTML by hand, and `andypartner.com`'s `Disallow: /_next/` quietly blocked `/_next/image` on `/` and `/mcp` (30 Nov 2026 council).
- `technical-seo.md`: added the `robots.txt` render-resource check (CSS, JS, images — including Next.js `/_next/image` and `assetPrefix`) and the pre/post-release snapshot diff gate for layout or template changes.
- `ai-search-visibility.md`: factual-accuracy checks now ground claims against a dated brand/pricing fact set in `context.md`, separate `cited-source` errors (fix owned stale pages first) from `uncited-model-memory`, and keep `data.md` updated with `seo-diff.mjs`.
- `backlinks-entity.md`: added directory contact-privacy rules (brand name, role email, `/contact`; no personal phone, home address, or holding LLC) and hosted MCP directory checks (verify remote-endpoint support and a direct site link).

## 9.11.1

- `serp.mjs` sends `resolve_poisoned_results`, so DataForSEO returns real organic results in place of `google.com/goto` stand-ins, and the goto warning now applies only to files saved before it. Why: on 29 Nov 2026 acredix.cl read absent on three of three Chile queries without the flag, and PTS #3 and IRL #7 with it, where Search Console had PTS at 4 to 5.

## 9.11.0

- Start from the business outcome. `context.md` gets an `## Outcome` block (outcome, system of record, counting rule, coverage, capacity, Business Profile) and the current focus a goal above the existing pace and a not-winnable list. New `scripts/check-focus.mjs` fails a review until they exist. Why: a rental client's bookings sat unread in its own database while we asked the owner five times for counts.
- `review.md`: a constraint ladder (capacity, enquiry to sale, local surfaces, then the site). A business with a Business Profile starts with `local-seo-gbp.md`. Why: a local service client's 16 to 20 articles earned about one Google click while Maps and reviews decided its market.
- Cut dead weight: the five-to-ten candidate quota, the weekly rival-sitemap and commit scans, and the weekly demand table (now monthly). A weekly run that moves no bet writes one screen. Work that only produces records is not a bet. Freezes on a money-page conversion fix last at most 28 days.
- `content-ops.md`: a qualified-outcome gate pauses a content lane with no outcomes in 8 weeks, or under 1 per 100 sessions over 200; it replaces the clicks-per-URL cut rule. Engines schedule only lanes that pass.
- `ship.md`: a stop rule for packages stuck on a third party (3 client messages or 2 runs). Why: a client's Bing listing took about 25 comments without verifying.
- `local-seo-gbp.md`: pin map checks to the target place; tag both the profile's website and booking links; listings beyond Google need evidence first. `serp.mjs` warns when over 30% of a query's organic results are `google.com/goto` links. `data.md` adds the Maps lookup and like-date comparisons. Lessons from November 2026 local-business re-plans.

## 9.10.0

- `serp.mjs` checks live rankings through DataForSEO's SERP API with `DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD`, the keys `demand.mjs` already uses. The Serper and treg.to paths are gone. Adds `--device` and `--location`, and reports AI Overviews. Older saved Serper files still render. Why: treg.to is retired, our Serper accounts are retired, and Paperclip Matias's rank checks were stopped (ARK-555, 16 Nov 2026).

## 9.9.3

- `serp.mjs` calls treg.to's Serper relay when `TREG_TOKEN` is set, and Serper directly with `SERPER_API_KEY` otherwise. Why: our own Serper accounts are retired, and Paperclip Matias's Serper key returned 403 (ARK-555, 16 Nov 2026).

## 9.9.2

- `data.md`: a Search Console cut of page with device or country drops rare rows, so size a page by page alone. Why: on laborix.cl (19 Oct to 11 Nov) page by device held 5,233 of 13,006 page impressions, and /ley-karin read 10 instead of 850 (growth triage, 15 Nov 2026).

## 9.9.1

- The Generative AI performance report is no longer called rollout-limited: Google opened it to every property on 31 Aug 2026. A 12 Nov 2026 API test returned no AI rows, so read it in the UI. Why: the stale note kept growth triage from reading it while an AI Overview citation loss on acredix.cl was being dated by hand (12 Nov 2026).

## 9.8.2

- `serp.mjs` reads the site from `displayedLink` when Serper wraps a result in a `google.com/goto` link. Why: since about October 2026 Serper wraps everything below position 3, so `--domain` reported "not in first 9" for a site at #7 and #9 in the same response (acredix.cl, 2026-10-30), and the Top 3 and result lists showed `google.com`.

## 9.8.1

- Shorter trigger-only description (about 180 to 80 tokens). It loads in every session, so the contents list moved out; the triggers stay.

## 9.8.0

- `ai-search-visibility.md` adds three reading rules: recommendations follow independent sources, so a recommendation gap routes to third-party work rather than more owned pages; assistant referrals undercount, so a low count is a measurement limit; and an optional "How did you hear about us?" answer with an AI option records journeys analytics miss. Why: acredix.cl drew about 11,000 Copilot citations in six months, mostly for a portal-name query, yet no sampled answer named Acredix and analytics showed 2 assistant visits in 90 days. Ideas adapted from coreyhaines31/marketingskills `ai-seo` (MIT).

## 9.7.0

- Search Console scripts accept `GSC_SERVICE_ACCOUNT_JSON` or `service-account.json` in the credentials directory, using an RS256 JWT and the read-only scope. Existing access-token and OAuth refresh flows remain available.

## 9.6.2

- `scripts/render-check.mjs` resolves `--out` to an absolute path and fails when a screenshot file is missing. Why: agent-browser runs as a daemon in its own folder, so a relative `--out` saved the screenshots there and the run reported PASS with no PNG in the out folder (14 Oct).

## 9.6.1

- `data.md` lists Firecrawl search and page reading for competitor pages and topic research, with costs, and says it is not a ranking check. Agents already used it, but the skill never named it.

## 9.6.0

Firecrawl Alexandria joins the data sources for demand direction and competitor size.

- `data.md` lists Alexandria Trends (5 credits a call: interest over time, by region, related queries) and Similarweb visits (110 credits a metric), with the CLI commands and their limits.
- Why: a trial on a small B2B site found Trends useful for multi-year direction and regional demand, but mostly empty for niche weekly lines. Similarweb read about 4 times the site's observed sessions and counts every channel and subdomain, so it sizes competitors only and never stands in for organic traffic.

## 9.5.0

Published pages are checked in a real browser before anyone reports them fine.

- New `scripts/render-check.mjs`: opens each URL at 1440x900 and 390x844 with agent-browser, scrolls so lazy images load, and fails on broken images, failed same-origin requests (from the browser's resource timing), sideways page overflow, tables or code blocks wider than their box, and not exactly one H1. It saves full-page screenshots and tells the agent to look at them. `--allow-sideways-scroll` accepts a swipe after a person has looked.
- `pages.md` live verification and `ship.md` step 4 require the script and a look at its screenshots. `data.md` lists it.
- Why: a new blog post passed status, H1, canonical, robots and internal-link checks on fetched HTML, and was reported fine, while its hero image was broken (the site's no-image fallback returned 404) and its tables hid a column on phones. The owner found it from a screenshot.

## 9.4.0

Content-engine calendars are built from DataForSEO data and operated only through the engine's CLI.

- `content-engine-webhooks.md` step 5 sets the calendar order: audit the engine's whole keyword pool for reported volume, find candidates in the buyer's own words (portals, forms, regulations), check live results, then schedule only keywords that name the page they feed and avoid landing-page head queries and existing posts. Login results and own-certificate look-ups join the no-go list; results led by document-sharing sites count as winnable. Why: on one engine calendar, 15 of 323 engine-chosen keywords had any measurable volume.
- New step 6: keywords, calendar, schedule and generation config go through the engine's CLI. A missing operation in an engine you own is a CLI gap to fix and release, with backend functions, deploy keys and database writes kept out of the workflow.
- SuperaSEO section: requires CLI 0.3.0 and lists `keywords add`, `calendar add` and `projects config get|set`.
- `demand.mjs --suggest <seed>` returns up to 200 phrases containing a seed, with volumes (DataForSEO Labs keyword suggestions). In a niche B2B market it finds the long tail that category-based idea endpoints miss.

## 9.3.1

`setup.md`: a newly added Search Console property returns no rows for about a day, so the baseline waits a day. URL Inspection works at once.

## 9.3.0

`serp.mjs --pages N` fetches N result pages per query and numbers them continuously, so a site at positions 11 to 30 is located in one call. `data.md` adds Vercel Web Analytics through its REST query API as a visits source for sites without Search Console.

## 9.2.0

Adds a demand-first calendar gate for content engines. Every keyword is sized with `demand.mjs` and checked with `serp.mjs` before scheduling, and each article names the service page and call to action it feeds. Engine volume tiers no longer count as demand evidence.

## 9.1.0

Tightens v9 without changing its method. Every chosen bet now ends a run in one defined state, and the page workflow has one owner for each field.

- `ship.md` defines **finished**: `live`, `package` (the work itself at its execution owner) or `evidence request`, with a package table per type of work. SKILL.md, review, content, authority and local references point to it instead of 14 differently worded completion phrases.
- When a package waits on the same kind of approval as an earlier one, the review drafts one approval-boundary line as an owner decision. The line removes the owner's per-item approval for one class of change and keeps the `pages.md` factual, evidence and delivery checks and the Publish Gate. It changes nothing until the owner accepts it.
- `pages.md` alone owns the evidence brief; `content-ops.md` and the package template link to it. Engine preflight, calendar verification and adapter handling move to `content-engine-webhooks.md`.
- Removes contradictions: directional outside demand still counts as discovery (`data.md`), one judgment method lives in `review.md`, and `pages.md` drops the v7 "ticket Blocked" state.
- `review.md` states its rules positively; prohibitions remain only for evidence and authority guardrails. The before/after causation and unknown-evidence rules now sit in SKILL.md's evidence rules instead of the review.
- Release process: every release that changes `SKILL.md`, a reference or a template replays the standing case set on each model a consumer's scheduled review uses.

## 9.0.0

Reviews now carry a focused business opportunity from performance and outside-demand evidence into useful work, distribution, conversion and the next learning decision. Existing v8 workspace records, tools and specialist capabilities remain.

- Add a concise current focus to `strategy.md`, derived from dated owner decisions, with capacity and the next decision.
- Require bounded discovery beyond own GSC in active growth reviews, active collection of original proof, one prioritization method and the strongest rejected alternative.
- Finish authorized work or a complete reviewable package and explicit handoff. Scheduled runs inherit existing site/run authority instead of universally stopping at proposals; a schedule grants no new public-action or outreach permission.
- Connect intent and live/queued inventory to destination choice, sources, section plan, draft/build, editing, exact contextual link changes, conversion and rendered proof. Reuse engine-native records.
- Continue independent useful work while live bets mature; preserve owner freezes and the three-unshipped-bet limit. Separate delivery wins from search/business outcomes and record the prediction that changes the next choice.
- Keep lane decisions sensitive to age, observation windows, role and qualified outcomes. Move community-source publication and image-rights procedures to conditional references.
- Replace the retired release-validation instructions with current structural and behavioral checks.

## 8.1.1

Preserves the credential-request hardening in `gsc-fetch.mjs` shipped in PR #195. The patch version was already in SKILL.md; this entry restores the missing changelog record.

## 8.1.0

`references/data.md` and `references/ai-search-visibility.md` add Bing Webmaster Tools' AI Performance report as an observed AI-citation source: citations, cited pages and grounding queries for Copilot and Bing AI summaries, exported as CSV (no API). Grounding queries become an accepted panel source, with their limit (engine search phrases, not user prompts), and a source of `gap` candidates when the cited page only loosely answers them. The export observes citations only, so the panel still covers mentions, recommendations and other engines. Found in the 2026-09-26 source review of a Refix SEO article (matias `vault/AGENT-DESK/reports/2026-09-26-refix-seo-loop-source-review.md`); until now, the skill's only AI-answer evidence was prompt panels it built itself.

## 8.0.2

`scripts/serp.mjs` defaults to 10 results and prints Serper's error message. Serper free accounts answer quoted and `site:` queries at 10 results but reject them at 20 with "Query pattern not allowed for free accounts"; the old default of 20 turned every operator query into a bare HTTP 400 during the 2026-09-22 Bsale and BHP research.

## 8.0.1

Fixes from the first two live v8 reviews (Andy Partner and Acredix, 2026-09-22). `references/setup.md`: brand terms must not be substrings of ordinary words; "acredita" matched "acreditación" and counted generic searches as brand. `references/review.md`: navigational demand for another site's login or portal is sized near zero; Acredix's Pronexo page ranks 7 to 9 on about 330 monthly impressions of that kind and earns no clicks. `scripts/review-data.mjs`: live checks report permanent (301, 308) and temporary (302, 303, 307) redirects separately.

## 8.0.0

The skill changes jobs: from operating a measurement loop to finding and shipping bets that grow search traffic. Audit behind the change: matias `vault/AGENT-DESK/reports/2026-09-22-seo-skill-growth-audit.md`. On the two busiest v7 workspaces, ten weeks of daily operation left 2 non-brand clicks per 28 days on each site, while most runs re-measured pages with a few dozen impressions. Design borrowed from [every-app/open-seo](https://github.com/every-app/open-seo) (shortlist then choose, honest sizing, research log, "what else we checked") and [iannuttall/seo](https://github.com/iannuttall/seo) (small router over tested scripts; its crawler replaces our link-graph tooling).

- **Modes:** `review` (weekly), `ship`, `scoreboard` (monthly), `setup`. `operate`, `bootstrap`, `technical-seo-fix`, `content-ops`, `pseo-planning`, `local-seo`, `monthly-report` and `diagnose` are gone; their domain knowledge stays in the references, loaded per bet.
- **Workspace:** `bets.md` replaces the ticket backlog; `research.md` logs paid lookups for reuse. `loops/`, cadence occurrences, per-URL measurement obligations, ship events, sleep certificates, coverage ledgers, frontier rungs, reconciliation stamps, the upgrade pass, `audit.md` and `taxonomy.md` are removed without conversion. `references/setup.md` moves v7 files into `archive/v7/`.
- **Lanes:** pages without a bet are judged as URL groups; a lane that earns under one click per URL per month for two reviews becomes a cut candidate.
- **Demand data:** new `scripts/serp.mjs` (Serper live results) and `scripts/demand.mjs` (DataForSEO volumes). `demand.mjs` is verified against a documented-shape fixture; its first live call happens when credentials exist.
- **Data pack:** new `scripts/review-data.mjs` (totals, brand split with query-row coverage, lanes, movers, flagged non-brand queries, countries, live URL checks). `scripts/gsc-fetch.mjs` accepts any dimension set, filters and data state, and exports its auth and paging for reuse.
- **Removed scripts:** `loop-state`, `cadence-status`, `workspace-state`, `seo-doctor`, `bootstrap-seo-workspace`, `portfolio-status`, `monthly-report`, `gsc-opportunities`, `link-graph-analyzer`, `rendered-link-export`. Removed references: `operating`, `policy`, `first-run`, `workspace`, `ahrefs`, `monthly-reporting`, `data-tools`. The Ahrefs External Crawl checkpoint is gone; the technical crawl is `npx seo report --url`.
- **Release check:** `dev/seo-growth-workspace/check-skill.mjs` now covers structure, links, script help, three golden fixtures, credential-free dry runs and a guard against retired v7 terms.

## 7.1.0

The skill records the duplication doctrine and adds a supply-side gate for engine-owned publishing. `references/search-console.md` states the duplication evidence tiers: string/lexical similarity between keywords or titles is an `[H]` flag that justifies investigation, never an `[E]` finding and never alone a consolidation decision; measured GSC query-overlap is the `[E]` evidence for a competing-pages problem; near-duplication is not a policy violation — Google: "Some duplicate content on a site is normal and it's not a violation of Google's spam policies" — because the determinant is why the pages exist, not how similar they are; and no third-party similarity threshold exists, so any locally adopted number is a local `[H]`, never an industry standard. The autopublish quality watch now includes the supply-side overlap gate (`references/content-engine-webhooks.md`, watch clause in `references/operating.md`): before an engine's publish window, compare the queue against the published corpus and against itself and alert on overlap, framed as doorway/scaled-content-abuse exposure rather than cannibalization, because the demand-side GSC signal arrives after pages rank. `references/policy.md` adds a Search Console Manual Actions cadence row — the first-party detector for that site-level exposure. A repo-wide search found none of the three unsupported claims in the skill (the removed helpful-content "duplicate, overlapping, or redundant articles" line, the "3 of top 10" figure, and duplicate-content-as-penalty framing); no text to remove.

## 7.0.0

SEO Ships no longer have a numerical rolling limit. The `cap` and `cap exception` commands, their exception allocation machinery, and cap fields in `ship record` output are removed; exit code 7 remains reserved so the refusal code does not move. Ship events, evidence and integrity gates, exact-revision approval, live verification, and 28-day measurement obligations remain mandatory. Historical `capExceptions` data is tolerated as inert legacy state and is never rewritten.

## 6.1.2

`bootstrap-seo-workspace.mjs` now reads the installed `SKILL.md` version when creating a reconciliation stamp. New workspaces therefore start reconciled to the release that created them instead of the stale hard-coded `5.2.3` value.

## 6.1.1

`seo-doctor.mjs` now accepts byte-identical real copies installed for multiple runtimes while continuing to fail closed when their skill contents differ. This keeps lifecycle plans compatible with dual-target, no-symlink installations without weakening install-drift detection.

## 6.1.0

Ahrefs External Crawl is now a mandatory monthly checkpoint at every SEO stage. A completed crawl qualifies only with at least 90% coverage of a dated declared site-wide or named partial scope, a normalized report, and independent verification of promoted findings; provider work stays in supervised UI use. Existing cadence occurrences and the reconciliation stamp carry the additive rollout, and workspace schema 1 is unchanged ([skills#162](https://github.com/JorgeMenaDev/skills/issues/162)).

## 6.0.1

`loop-state.mjs` now records dated URL-specific cap exceptions through an idempotent writer and preflights named planned URLs, including qualifying shared releases, against unused grant tokens. `sleep heartbeat` now re-runs the certificate's drift, due/in-flight work, coverage, and autopublish guards before refreshing the heartbeat, and refuses once its wake date is due. The workspace schema is unchanged; transitions remain code-and-fixture owned ([skills#146](https://github.com/JorgeMenaDev/skills/issues/146)).

## 6.0.0

The radical simplification ([skills#145](https://github.com/JorgeMenaDev/skills/issues/145); ratified proposal: matias `vault/AGENT-DESK/reports/2026-07-15-seo-skill-radical-simplification.md`). **Zero on-disk workspace format changes** — every existing workspace keeps working; on first v6 contact a workspace is drifted and clears it with the new upgrade pass (`references/operating.md`).

### The protocol is now code

`scripts/loop-state.mjs` is the single writer and validator of all `loops/` state and the reconciliation stamp: occurrence and obligation lifecycles with idempotent crash retries, ship events and the rolling cap, sleep certification (fail-closed exit codes for drift, in-flight state, stale coverage, armed ungated autopublish), stamp check/write, and read-only `verify` (proven byte-neutral on all seven live consumer workspaces before release). ~150 lines of serialization prose died into it; field-discovered edge cases become fixtures in `dev/seo-growth-workspace/fixtures/loop-state/`, never new clauses. Adversarially reviewed (codex, 13 findings: 12 fixed, 1 rejected with an in-code note).

### The upgrade recap is now a 12-line upgrade pass

The four-check recap ceremony, its 908-word template, version-window reconstruction, `version-driven`/`incidental hygiene` classification, same-day compounding rules, report filename law, and the `carried by` vocabulary are deleted. What remains: `verify` (code), re-judge every open row with a dated disposition (judgment), check ships/promises have obligations (judgment), short dated report, re-stamp. Drift semantics are unchanged: absence is drift; drift blocks sleep certificates only.

### Where every file went

| v5 file | v6 home |
| --- | --- |
| references/never-dry-loop.md, operating-loop.md, ticket-architecture.md, frontier-sweep.md, evidence-conventions.md, scheduled-operation.md | references/operating.md (serialization → scripts/loop-state.mjs) |
| references/operating-policy.md | references/policy.md (near-verbatim) |
| references/hub-mode.md, migrate-uninstall.md, portfolio-registry.md, adapters.md, admin-preflight.md | references/workspace.md |
| references/phase-architecture.md, business-context.md | references/first-run.md |
| references/page-evidence.md, page-launch.md | references/pages.md |
| references/conversion-cta.md, posthog-outcome-bridge.md | references/conversion.md |
| references/community-source-pages.md | references/content-ops.md |
| references/image-rights.md | references/backlinks-entity.md |
| references/affiliate-promo-integrity.md | references/commercial-integrity.md |
| templates/upgrade-recap.md, sleep-certificate.md | superseded by scripts/loop-state.mjs |
| templates/frontier-sweep-ledger.md, page-evidence.md, gsc-opportunity.md, backlink-gap.md, admin-setup.md, portfolio-index.md, utility-tool-page-plan.md | inlined in their owning references |

### Governance

The proposal's §4.1 design rules are the skill's constitution, carried in SKILL.md. Rule 4 kills the friction→release flywheel: a new normative clause requires evidence that judgment failed twice on the same point with bad SEO consequences. The v5 release harness (2,571-line validator, 17 manual attestations, gate-results artifacts) is replaced by `dev/seo-growth-workspace/check-skill.mjs` + the fixture suites; adversarial review is mandatory only for script-behavior or outcome-protecting-invariant changes.

## 5.2.3 and earlier

See the closed release-run records under `dev/seo-growth-workspace/` and the git history of the deleted `dev/seo-growth-workspace/release-checklist.md`.
