# AI Search Visibility

Use the evidence rules in SKILL.md. This reference adds AI-observation fields.

Use for `authority` candidates that involve AI answers, for bets that aim at AI citations, and whenever the user asks how the site shows up in an assistant or AI search surface. AI visibility is part of ordinary organic growth work, not a separate mode.

No special markup tricks exist for Google AI surfaces: AI Overviews and AI Mode use core Search systems, and Google says no AI-specific markup or files are required. This workflow is about access, extractability, and honest measurement, not a scoring model, preferred word count, or visibility forecast. For Google this is still SEO: crawlable helpful content, clear entities and visible proof. `llms.txt`, chunking and "AEO/GEO" tactics are unproven; label them so and never make them a gate. Agent setup is different: an agent that cannot discover sign-in cannot use the product, so check it with `scripts/agent-discovery.mjs` (see [data.md](data.md)).

## Before a change

Save a dated baseline in the site's report. Record the property, final window, source, filters, coverage gaps and next outcome check. Repeat on comparable dates. Use available reports first. Leave a missing source unknown and continue without enrolling a business, adding a tracker or changing settings.

- **Google.** [Archive daily totals](search-console.md#preserve-history) for both scopes at the first baseline and append each closed month at scoreboard time. Use the pack's AI subset of overall clicks. For affected URLs, run `gsc-fetch.mjs --scope generativeAi --dimensions page` for the same dates. Keep property totals separate from page sums. In [Insights](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights), save a relevant query group's displayed impression-share range when available. Its denominator is AI responses in that group. It measures how often a response linked to the property. Multiple properties can appear together.
- **Bing.** Save the AI Performance export under `reports/data/` ([limits](data.md)). Check [Topics Portfolio](https://blogs.bing.com/webmaster/2026/10/introducing-topics-portfolio-beta-in-ai-performance/) when available. Record a relevant Opportunity Query, topic and displayed citation range. These are retrieval phrases where others appear. Validate buyer intent and existing coverage before proposing a gap. They reveal neither the user's prompt nor a specific competing answer.
- **ChatGPT.** For an existing verified [Business Hub](https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt) profile, record its type, reported mentions and website clicks separately. Online mentions can include links, citations or shopping offers. Keep this metric apart from observed brand names in the panel.
- **Clarity.** If [Citations](https://clarity.microsoft.com/ai-visibility/citations) is available, preserve its stated coverage, comparison set and date alongside any share. Keep provider counts separate because sources may overlap.
- **Visits and outcomes.** Use the existing analytics system. In GA4 check the [AI Assistant channel](https://support.google.com/analytics/answer/9164320) first. Otherwise count distinct landing sessions by exact assistant referrer host, falling back to a known entry campaign source when the referrer is missing or direct. Report tag-only counts, host and test exclusions, and sessions reaching the site's next step. Keep untagged direct traffic unattributed. A click toward signup is only an intermediate step. Report verified outcomes separately using the site's attribution rules.

Use the panel below for answer wording, recommendations and citation evidence. Stop here only for a measurement-only request. For an explicit AEO or answer audit, record a scope verdict per surface. Use a dated, relevant, verified sample or make one bounded observation within authority. If a step is barred, blocked or missing, label that surface partial or unavailable, preserve the attempt and give an owner and reopening trigger. Reclassify older runs under today's session and submission checks. Preserve failed checks as history only, outside findings and trend comparisons.

### Buyer paths and local answers

Compare current and prior assistant sessions by exact source, landing URL, language and buyer job. Show the first useful result, next action, request and qualified outcome separately. Flag confirmation-page entrants, attribution gaps and unknowns. Keep property totals, page sums, tags and panel answers distinct. Include every affected landing family in the baseline, even when it has zero requests.

For local services, separate traveller origin from destination, body names from place labels and images, and direct from marketplace links. Compare tagged profile links with plain URLs within each Search Console scope. A campaign parameter cannot identify the placement. Inspect the source behind a repeated shortlist and check whether it also serves the buyer's locale. Compare any deadline, price or eligibility claim with visible offer text, localised counterparts, summaries, terms and downloads. Record conflicting triggers or exceptions and the authority that can resolve them before editing. A recommendation for a date is never confirmation of availability.

Index backing matters, but engines may combine their own crawlers, partner indexes, and user-triggered fetches. Treat a missing direct-crawler path as reduced eligibility, not proof that a URL can never surface through another source.

## 1. Crawler access inventory

Run the purpose-split check in `references/technical-seo.md`. Separate training/model-improvement crawlers from search/discovery crawlers and user-triggered fetchers, then verify both robots and CDN/WAF logs. Blocking a direct discovery/fetch path reduces full-content citation eligibility; it does not prove every title/link path is gone. Training controls are separate: notably, Google-Extended does not control Google Search or its AI features. Record the per-bot decision, enforcement surface, and observed result in `.seo/strategy.md`.

Do not scrape assistant products or add a provider integration. Manual observation is the default. If a future site sampler is investigated separately, require same-origin enforcement, private-address rejection, redirect revalidation, byte/page/time limits, and raw provenance before implementation.

## 2. Observation contract

### Panel construction, freeze, and versioning

Build separate sets for unbranded discovery and named-brand accuracy checks. Start with dated demand in the buyer's market.

- Deduplicate visible queries in ordinary Search Console exports before filtering. Scan each language for short buying terms as well as longer questions. Include local punctuation, accents and unaccented variants. In Spanish, look for “¿cuánto cuesta…?”, “cuanto cuesta”, “cambiar de”, “puedo usar” and “se integra con”. Check price, switching, eligibility and integration intent even without a question word. Record query coverage. Google searches and [Bing retrieval phrases](data.md) are leads for research, not verbatim assistant prompts.
- Compare the wording with authorised, anonymised sales and support objections, the query plan, live results and relevant public competitor reviews. A complaint suggests a question. Verify any competitor claim independently. Keep private messages and identifying details out of prompts and reports.
- Check buyer fit and the existing or queued destination. Choose prompts that could change a decision. Label generated variants and unsupported assumptions as hypotheses, separate from observed demand. When first-party evidence is missing, record the business assumption behind the test.

For each prompt save a stable ID, version, exact wording, source and date, reason for selection, buyer stage, brand status, market and locale, intended surface or mode and evidence limits.

Freeze prompts, intended session conditions and repeat counts before sampling. Plan repeats for local or personalized observations and any question where recurrence could change the decision. Prioritize the most consequential questions within capacity and record omitted classes. There is no fixed panel size, engine list or cadence. When membership or wording changes, issue a new version, preserve earlier observations and explain which comparisons no longer hold. Never select prompts or repeats based on the answers.

### Session check

Before the first prompt on each surface, record the visible model, mode, locale and location method, login, personalization and memory state. Recheck if the session changes. Use a fresh conversation per repeat. Prefer an authorised guest session or a verified unpersonalized mode without changing account settings. [Temporary chat can still be personalized](https://help.openai.com/en/articles/8914046-temporary-chat-in-chatgpt).

For independent discovery count answers to unbranded prompts in verified fresh guest or unpersonalized sessions, whether or not the answer names the business. Record residual location and session limits. Keep branded prompts and personalized or unknown sessions separate for portrayal checks. If an answer reveals prior owner context, exclude the affected session from independent counts, including earlier answers under the same uncertain conditions. Preserve all rows and explain exclusions. If none qualify, independent discovery is unknown.

### Check every submission

Start with an empty composer. If a draft remains, leave it untouched and open a fresh conversation. Before sending, match the full input to the frozen prompt. After sending, verify the displayed user message against it.

If the submitted text differs or cannot be verified, log the attempt and reason without copying private draft content. Exclude it from completed counts and all findings, including branded accuracy. Within the agreed limits, replace only that missing run in a fresh conversation and link both IDs. Otherwise report the gap. Never retry a valid answer because of its content.

### Observation rows

In the dated report keep one row per run with its full context. Mark blocked or skipped attempts separately from completed answers.

| Observation ID | Observed at + timezone | Platform | Visible model/version | Surface/mode | Prompt ID + version | Verbatim query | Declared intent | Buyer stage | Country + locale | City/coordinates + location method | Login/account state | Personalization/memory state | Device/app | Run number | Declared repeat count | Businesses mentioned + order | Mention evidence | Recommendation evidence | Citation URLs | Citation evidence | Maps/place state | Transactional/booking/calling state | Sponsored state | Evidence artifact | Limitations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `AI-YYYY-MM-DD-001-R01` | ISO 8601 timestamp | visible product/platform | visible identifier, or `not visible` | web answer, Maps/place result, AI Overview/Mode, transactional, or sponsored | stable ID + version | exact input | recorded intent | shared stage or `Unknown` | country + language | declared place and how controlled | logged in/out + account scope | known state, `unknown`, or reset method | hardware + browser/app | `1` | planned/completed repeats | ordered verbatim names | quoted/captured wording or `none observed` | quoted/captured wording or `none observed` | URLs or `none observed` | linked passage and capture limits | present/absent/not visible | reservation/call/Shopping state | present/absent/not visible | screenshot/export path | sampling and visibility limits |

Use the semantics independently on every row:

- **Mention**: the answer names the business. Naming alone is not endorsement.
- **Recommendation**: the answer wording affirmatively suggests, selects, or prefers the business for the declared query. Preserve the wording that supports this classification.
- **Citation**: the answer exposes a source/link attributable to a claim or answer passage. A citation may occur without a brand mention or recommendation.

Do not infer one semantic from another. Record `none observed` only after checking the visible answer; use `not visible`, `unavailable`, or `unknown` when the surface or state could not be checked. Visible product/model identifiers are transcribed, never guessed.

Group runs by prompt version, platform/model, mode, market, session conditions and period. Give planned, completed and independently eligible counts. Say how many answers exposed inspectable citations. Report observed recurrence as `x of y completed runs` within each group. When capture is partial, label the observed count a lower bound and report unknowns. With no inspectable evidence leave citation recurrence unknown. One answer can expose an error but cannot establish repeatability. Never extrapolate to platform reach, rankings, hidden sources or future performance.

### Interpretation and outcomes

Keep these observations distinct: impression/exposure, mention, recommendation, citation/link, referral session, conversion event, qualified lead or completed/qualified call, customer, revenue, and assisted-conversion interpretation. The outcome chain in SKILL.md supplies the order; `references/conversion.md` owns conversion and qualification workflows, and `references/local-seo-gbp.md` owns local/GBP measurement.

A recommendation is not a click; a referral is not a lead; and a conversion event is not automatically qualified. A GBP or assistant call-button click is not proof of a completed, answered, or qualified call. UTMs help only where a controllable tagged link survives. Assistant-selected links and offline/direct journeys often do not preserve them. Geo-grid scanning is a sampling methodology, not a Google metric.

Visibility observations alone cannot establish causal AI selection, Map Pack, citation, lead, call, customer, or revenue effects. Report observed source, citation, referral, and outcome changes with concurrent changes and uncertainty; never promise, project, or calculate AI-visibility lift from an action. Use `references/search-console.md` for visibly available Search Console generative-AI reporting and keep it separate from sampled answers.

Three patterns shape how to read and act on these observations. They come from observational, partly vendor-run studies (2026, collected in the marketingskills `ai-seo` references); treat them as hypotheses, never as forecasts.

- **Check who benefits.** An assistant can cite your comparison to recommend a rival without naming you. For task queries, note who the answer directs the buyer to use next, including the assistant itself. An accurate download link may satisfy the request even if the assistant offers to draft the document. Inspect the passage and the evidence behind the shortlist before deciding whether the gap is in your content or an independent source.
- **Assistant referrals undercount.** Most visits that follow an assistant answer arrive as direct or branded search, with no AI referrer. A low assistant-referral count is a measurement limit, not proof of no exposure. When a known exposure change has a date, also read branded search and direct visits to the exposed pages over the following days.
- **Ask people.** Where the site has a lead or booking form, an optional "How did you hear about us?" field with an AI-assistant option, plus an optional "What did you ask?", is the cheapest record of journeys analytics cannot see. Answers are self-reported anecdotes, not causal proof, and must not add required friction.

## 3. Source-page gap and portrayal

For each panel review, fill the compact table below in the dated report. Link to observation IDs for exact prompts, context, dates and capture limits. Include an owner and recheck date for each material gap, even when taking no action. Label proposed owners or dates if unconfirmed. If no page can be identified, describe what was visible and what remains unknown.

1. Save the raw URL and linked passage before closing the answer. Separate direct citations from [related links](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt) and unresolved destinations. A publisher label or generic redirect cannot identify a page.
2. Count a resolved cited page once per answer. Group only verified equivalents, such as text highlights on the same document. Preserve meaningful parameters such as video IDs, languages and product variants. Keep publisher totals separate. Never turn missing source detail into a negative result.
3. Within comparable conditions show repeats for each question and, separately, distinct prompts citing the page across the panel. A page seen once on each of two questions has breadth but no demonstrated repeat for either. Keep personalized and uncertain evidence outside independent counts.
4. Inspect recurring or decision-critical pages first. Check who controls the page, which claim and business it supports, whether we already appear, reader value and a credible route to inclusion. A competitor's page may reveal missing product proof. A directory category may have different eligibility from a vendor profile. Check [authority requirements](backlinks-entity.md) before proposing contact. Frequency alone never authorizes outreach or decides the bet.

| Gap / observation IDs | Page, publisher and type | Repeats per prompt | Distinct prompts | Claim and brands supported | Fit, eligibility and limits | Class and reason | Route, owner and recheck |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Example / A1, A2 | https://guide.example/tools · independent directory | P1 twice in two completed runs | 1 | Rival's price, our brand absent | Relevant, eligibility unknown | Insufficient evidence until licence verified | No action · analyst · 2027-01-12 (proposed) |

Choose exactly one opportunity class for every material gap: `owned-content deficiency`, `legitimate editorial/earned-media opportunity`, `commercial relationship requiring disclosure/link review`, `irrelevant`, `unattainable`, or `insufficient evidence`. The opportunity class is the inference; the action route is its bounded consequence. Every material gap gets exactly one action route from the same destination set below. The class alone does not authorize contact or publication.

### Factual-accuracy and portrayal record

For every answer describing the business, record what it claims separately from any recommendation or optional sentiment judgement. Check it against dated product, market, plan and price evidence in `context.md` and its public sources. For each disputed claim open the linked page and record whether it supports, contradicts or does not address that claim. If inaccessible, record unknown.

Correct stale owned evidence first. Consider an authorised correction request only when the external page itself is wrong. A platform guide may describe an option the product does not offer. If the answer overreaches while the sources are correct, retain the discrepancy and recheck without rewriting accurate copy or contacting the publisher. When no supporting citation is visible, leave the origin unknown.

| Portrayal ID | Observation ID | Brand mention | Recommendation | Citation state | Cited source | Concise portrayal sentence | Factual accuracy | Supporting/contradicting evidence | Missing material qualifier | Outdated information | Unsupported claim | Entity confusion | Sentiment | Sentiment rubric | Buyer stage | Action route | Route reason | Owner | Next/recheck date | Limitations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `POR-001` | run ID | separate observed field | separate observed field | observed yes/no/not visible | URL + which claim it supports, or `none observed` | faithful concise rendering | accurate/inaccurate/mixed/insufficient evidence | public URL, record, or artifact | exact omission or `none observed` | exact issue or `none observed` | exact issue or `none observed` | confused entity or `none observed` | optional label or `not assessed` | required if assessed | shared stage or `Unknown` | exactly one route below | why this is the sole route | person/role | date | access and sample limits |

Every material gap and every portrayal finding routes to exactly one existing destination:

1. `content` → a review candidate for an owned-content deficiency or factual correction.
2. `backlink work-log` → `.seo/backlinks/work-log.md` for a legitimate, manually reviewed editorial/earned-media opportunity.
3. `commercial disclosure review` → the review governed by `references/commercial-integrity.md` and link qualification in `references/backlinks-entity.md` when a material, gifted, paid, affiliate, or sponsored relationship is involved.
4. `no action` → record a specific reason, including irrelevant, unattainable, insufficient evidence, already accurate, or no ethical/credible intervention.

Keep observations in dated reports; actions become review candidates. Tag only the shared buyer stage here; construction of a customer journey belongs elsewhere. The [commercial integrity contract](commercial-integrity.md) remains the sole source for comparison methodology, ownership/self-inclusion, disclosure, and authority-rental rules.

Manual review is always supported and no paid provider is required. If optional third-party data is pasted into a record, label it `Third-party estimate` and record provider, observed/export date, cost, sample/coverage, freshness, privacy constraints, UI/method drift, and limitations. It is not ground truth and does not replace row-level manual evidence.

## 4. Passage extractability and source footprint

Use a non-scored passage-extractability matrix for a page/query pair. Do not prescribe a word count or estimate citation lift.

| Query | URL | Route/page family | Answer location | Self-contained subject | Sourced facts | Present in raw/server-rendered HTML | Limitation | Fix route | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| verbatim query | public URL | page family | locator | observed evidence | observed evidence | yes/no/not checked + artifact | evidence limit | existing content, technical, or AI-visibility candidate | dated recheck + artifact |

Use `references/technical-seo.md` for raw/server-rendered HTML proof and `references/pages.md` for claim substantiation. A successful fetch does not prove support or extractability.

Use a dated URL-backed source footprint to distinguish owned sources from independent evidence:

| Source/platform | Owned or independent | Public URL | What it establishes | Context relevance | Public/indexable state | Checked date | Evidence limitation | Candidate route |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| named source | owned/independent | actual URL | bounded observed fact | why it matters | observed/not visible/not checked/unavailable | date | login gate, rate limit, manual sample, or other limit | entity, backlink, content, technical, or AI-visibility candidate |

Login-gated, unavailable, rate-limited, or manually sampled sources are limited or missing evidence, never negative findings. Never claim a platform was automatically scanned when the evidence is a search URL or manual instruction.

## 5. Monthly spot-check

Re-run the maintained prompt set at most monthly, when a review needs it. Log each run to `.seo/reports/ai-visibility-YYYY-MM-DD.md` and compare like-for-like rows. Track assistant referrals in analytics where observable; citation captures remain dated samples. Standard GSC Performance can include AI-surface activity but cannot establish AI causality. Use [Search Console](search-console.md) for scoped Google clicks and impressions.

## Exit criteria for a panel review

- Crawler allow/block decision recorded in `.seo/strategy.md`.
- Prompt versions, session checks, run coverage, independent discovery result or unknown, observation rows and cited-page table (or capture gap) saved to `.seo/reports/ai-visibility-YYYY-MM-DD.md`.
- Every material source gap has one opportunity class and exactly one bounded action route; every portrayal finding also has exactly one bounded action route.
- Extractability/source-footprint findings become review candidates or are explicitly given `no action` with a reason.
- Assistant-referral tracking exists in analytics, or the blocker is documented with an owner.

## Guardrails

- Do not fabricate authority: no invented statistics, fake credentials, synthetic reviews or mentions, sockpuppets, forum spam, covert placements, hidden prompt injection, crawler-targeted instructions, or content intended to manipulate model behaviour.
- No scraping, provider dependency, outreach automation, deterministic query-fan-out reconstruction, guest-post quota, authority rental, special AI markup recipe, preferred word-count recipe, composite score, or prediction of citation, traffic, lead, revenue, or AI-visibility lift.
- Do not import or recommend third-party GEO audit code, prompts, templates, installers, dependencies, or scores. A future sampler requires its own bounded security investigation.
- Report only dated observed samples and separately labelled outcomes. Never guarantee rankings, citations, recommendations, Map Pack visibility, leads, calls, customers, or revenue.
