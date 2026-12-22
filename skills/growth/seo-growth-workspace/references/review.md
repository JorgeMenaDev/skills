# Review

The weekly growth cycle: diagnose the business constraint, discover demand, choose a focused opportunity, take it to **finished** and decide what to learn next. The site's capacity and explicit maintenance or pause instructions bound the cycle.

## 1. Establish the focus

Read `context.md`, the first Current focus in `strategy.md`, `bets.md`, the latest review and `research.md`. Read current owner decisions and release evidence outside the workspace too. Check for an existing review this week, queued work and pending delivery before repeating research. Resume the existing record on a retry.

Run `node "$SKILL_DIR/scripts/check-focus.mjs" "$SITE_WORKSPACE" --require-sources` and follow [Decision sources](setup.md#decision-sources). Compare the actual audience, markets, offer, exclusions, approvals and launch gates. Record the dated source and any change. An approved direction may justify measuring an existing page while a release or submission remains gated. Hold disputed work until resolved. Continue independent checks. In read-only reviews, report the proposed reconciliation and leave the snapshot unchanged.

**Constraint ladder.** Name the constraint as the first rung that limits outcomes, checked in this order:

1. Capacity and utilisation: can the business serve more (free cars, crew days, seats)?
2. Enquiry to sale: how many enquiries become sales, and why the rest are lost.
3. Local surfaces: Maps, reviews and listings. A business with a Google Business Profile starts with [local-seo-gbp.md](local-seo-gbp.md).
4. The site and organic search.

Work on a lower rung needs a recorded reason the rungs above are not the limit. Rungs 1 and 2 are owner and [conversion.md](conversion.md) work: name them in the focus and prepare what the mandate allows. Why: a local cleaning business's 16 to 20 articles earned about one Google click while Maps and reviews decided its market, and a regional rental business's bookings sat unread in its own database while we asked the owner five times for counts.

Inspect pending work, queued content and every open `package` or `evidence request` before adding anything. Resolve stale status from delivery evidence. At most three **unshipped** bets may be open; live bets awaiting results leave those slots free. Advance an existing bet that serves the same customer job instead of opening another. If no v8 review has read `archive/v7/backlog.md`, read its open rows once as candidates.

## 2. Read performance and due results

```bash
node "$SKILL_DIR/scripts/review-data.mjs" --site <property> --brand "<brand terms>" --opportunities \
  --urls "<home>,<top money page>,<origin>/robots.txt,<origin>/sitemap.xml" \
  --out "$SITE_WORKSPACE/reports/data/review-YYYY-MM-DD"
```

Next to the pack, build the clicks-to-outcome table: for each landing page, Search Console clicks beside the qualified outcomes from sessions that entered there. A business with a Business Profile adds the profile's tagged website and booking links as their own rows. A page with clicks and no outcomes is a candidate. A traffic total is not. Business outcomes come from the system of record by the counting rule in `context.md`, on like dates.

Replay the pack with [dated page evidence](search-console.md#weekly-opportunities). Check breakouts against buyer intent and paused lanes. Inspect recurring overlaps for actual loss before proposing a change. Recheck pending [post-release indexing](search-console.md#post-release-indexing) on changed URLs.

Credentials and property come from `context.md` or the hub registry. Give each live check a verdict. A failed check on a page that should be up, lost canonical or unexpected `noindex` becomes the first candidate and sets run status `alerted`. So does a lane with at least 10 previous-window clicks that loses more than half. For a traffic-drop request, diagnose it with [search-console.md](search-console.md) first.

Check the live table actually contains the required URLs. For HTML expect one active self-canonical in the head and no applicable noindex. Verify robots and sitemap content, redirects, resources and pending release crawls separately. A fetch or coverage gap cannot clear an alert. Compare every lane present in either window. When a lane disappears or either export is incomplete, verify the same group over both windows with a scoped page filter before declaring a loss. Keep missing evidence unknown.

For due bets, compare their metric over equal before/after windows using final data only. For query-to-page evidence:

```bash
node "$SKILL_DIR/scripts/gsc-fetch.mjs" --site <property> --start <d> --end <d> \
  --dimensions query,page --filter page:equals:<url>
```

Choose `won`, `lost`, `killed` or `extended` against the recorded success/kill rule. Extension is allowed once for incomplete data, with a new date. Move resolved bets to Closed with evidence, the prediction that held or failed, and the next changed choice. Record delivery correctness and search or business outcomes as separate results; a working redirect proves delivery only.

Before a check date, verify delivery or leading signals when they could change a decision. While a bet's search data matures, continue independent discovery, preparation and execution within capacity. To defer work for interference, name the overlapping page, query intent or outcome path, then sequence the changes or measure them together. A freeze holds a conversion fix on a money page for at most 28 days and is never extended; then the fix ships and both are measured together. Why: one client's homepage redesign sat frozen for 46 days behind readouts. Explicit owner freezes still govern.

## 3. Discover outside the current footprint

Before comparing candidates, follow [coverage.md](coverage.md) for the chosen scope. A material change of positioning or release reopens affected areas even without an active bet. Check the most consequential gap within the site's budget. Respect maintenance, pauses and separate approval gates in both scopes.

Monthly, or when the focus changes or a bet needs it, an active growth review adds a bounded outside-demand check: evidence from beyond the site's own Search Console. Weekly runs reuse the last one. Reuse relevant research under 30 days old, naming the outside source and what it changes this cycle. Sources: real buyer questions and objections, live results, competitor page types, market or language demand, tools people use and earned distribution opportunities. [competitor-profiling.md](competitor-profiling.md) sizes this check; a full profile is for when its extra evidence can change a bet. When new or better pages could be the next bet, include the [rankable keywords](content-ops.md#rankable-keywords) table.

In that run's report, keep a small demand-to-destination table. Reuse recent rows when the focus is unchanged:

| Customer job / intent | Market / language | Source and date | Observed or estimated demand | Result format | Existing or queued destination | Missing value / proof | Qualified next step |
| --- | --- | --- | --- | --- | --- | --- | --- |

A claim from a post, thread or repository enters `research.md` with its author, incentive, what was tested and the decision. An anecdote can suggest a test. It cannot size a bet.

Acquire the evidence that gives the chosen work its value: existing product behavior, demonstrations, customer questions, sales and support objections, documented tests or expert answers. Private customer material stays private. Voluntarily supplied AI-discovery prompts can inform topics or a new observation-panel version; keep self-report separate from referral analytics. Collect missing proof now where authorized, through existing channels; what remains becomes an `evidence request` ([ship.md](ship.md)). Drafts carry only supported claims.

Notice time-sensitive buyer changes such as a product release, changed price or obsolete instruction, and record an expiry when it affects the choice. Maintenance runs may reuse recent discovery or skip it, citing the owner or capacity reason.

## 4. Compare opportunities and judge lanes

Compare the credible candidates the evidence supports, with no quota; every row needs its own evidence.

| Kind | Opportunity |
| --- | --- |
| `gap` | Demand with no suitable destination, including pages, tools and local surfaces |
| `underperformer` | Demand reaches a weak page, low CTR result, page-two result or competing pages |
| `protect` | A useful winning page is slipping or at risk |
| `defect` | Access, indexing, redirect or rendering problem with a demonstrated consequence |
| `conversion` | Visitors cannot or do not take a useful next step |
| `authority` | Relevant listings, citations, partner/resource pages or AI-answer sources |
| `cut` | A mature lane does not justify its cost |

**Judgment method**, the same for every kind and every reference that chooses work: business fit, demand evidence, distinctive value, mechanism, plausible gain, confidence and effort/capacity. Label evidence and size scenarios with their assumptions. Navigational demand for another site's login rarely sends visitors to a third-party page; size it near zero unless the page serves that exact task.

Run only the lookup that can change the ranking: a live result check for a ranking claim; a volume estimate for an unmeasured keyword gap when it would change the choice. Reuse `research.md`; default budget is ten live checks and one demand request, plus the monthly [rankable keywords](content-ops.md#rankable-keywords) budget, unless `context.md` sets another.

Judge URL groups using URLs, clicks, clicks per URL per month, age, completed observation windows, purpose and qualified outcomes. A content lane that fails the qualified-outcome gate in [content-ops.md](content-ops.md) pauses. Decide keep, cut or re-point with reasons; young pages and conversion-support pages need context.

## 5. Choose and finish

Choose up to three unshipped bets within remaining capacity. Prefer a demonstrated problem for likely customers with a credible path to more outcomes. Work that produces only records (readouts, freeze extensions, contamination notes, long reports, another chase of a stuck listing) is not a bet: kill it, or put it to the owner as one decision. Real access or indexing failures and measurable losses go first; ease alone earns a candidate no priority. Argue for the strongest rejected alternative and state why the leader wins. Give the remaining candidates a specific disposition.

Record the opportunity and hypothesis in the current focus. Take each chosen bet to **finished** with [ship.md](ship.md) in this run; its package table routes page, engine, authority, local, technical and conversion work.

**Propose an approval-boundary line when approvals repeat.** The trigger is a bet from this run that ends as a `package` waiting on the same kind of approval as an earlier package in `bets.md`; cite both bet IDs. Draft one line for the site's approval boundary that lets that class of change ship without the owner's per-item approval: the class, its limits, who reviews instead and the gates that still apply. Once accepted, the line is the explicit owner instruction [pages.md](pages.md) allows; the `pages.md` factual, evidence and delivery checks still apply, and published articles still pass the [content-ops.md](content-ops.md) Publish Gate with a named human reviewer. The proposal lives only in the report's next move, as an owner decision. After the owner accepts it, record the dated decision in `strategy.md` and the line in `context.md`.

No-action is a valid outcome when the site's mandate, exhausted capacity or evidence about the alternatives supports it. Record the reason and the trigger that reopens the choice.

## 6. Record the decision

Keep bets short; detail belongs in the report or existing engine revision:

```md
### B-012 Help buyers compare the supported integrations
- Kind: gap · Status: proposed · Opened: YYYY-MM-DD · Evidence: <report or engine revision>
- Hypothesis: <customer demand, missing value and predicted search/business effect>
- Work: <destination decision and package location>
- Distribution / conversion: <relevant incoming link or placement, useful CTA and destination>
- Finished: <live | package | evidence request> · <live proof; or remaining gate, owner and next action>
- Success: <metric and threshold/baseline>. Kill: <rule>. Check: <date or live date + window>.
```

Status moves `proposed → approved → live → won | lost | killed`. Approval comes from the owner or the site's approval boundary. Record that basis and reuse granted authority.

On the first eligible weekly run each month, close the previous calendar month for this site using [scoreboard.md](scoreboard.md). Require final data through month end. Resume missing sections on retries, reuse a complete report and record any deferral with the next eligible date. Keep a link in the review. Skip the close for a narrow diagnostic.

A routine weekly run that opens and resolves no bet writes one screen in `reports/review-YYYY-MM-DD.md`: outcomes against the goal, any flag, and the next move. An expanded review, a run that chooses or resolves a bet and the monthly close include these sections:

- **Your next SEO move:** at most three bullets: each chosen bet's finished state, and the next actor, action or owner decision, including any proposed boundary line.
- **Focus and numbers:** current business constraint, 28 days vs previous 28, qualified outcomes or unknown, non-brand query-row coverage, lane calls.
- **Discovery and choice:** demand-to-destination table, candidate comparison, strongest rejected alternative and capacity/interference decisions.
- **Finished bets:** state with live proof or package location, distribution, conversion, baseline, success/kill rule and check date; remaining gate, owner and next action.
- **Learning:** resolved bets, prediction tested and next changed choice.
- **What else we checked:** remaining candidates and reasons. Include or link the [coverage table](coverage.md). For an answer audit, mark each surface observed, partial or unavailable and link the evidence.
- **How this was made:** data windows, source dates, live query/country/language/time, actual lookups/costs, preparation effort, operator handoffs and limits.

Append two to four prose sentences to `log.md`. Done when every chosen bet is finished, or the no-action decision is recorded with its reopening trigger, and report, focus, bets and log agree.
