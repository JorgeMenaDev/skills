# Scoreboard

The monthly read that says whether SEO is working, per site and across a hub. Run it in the first days of the month for the month just closed.

A weekly close or a request naming one site covers only that site. A portfolio request covers the selected sites and a hub summary. Reuse completed site reports for the same calendar month. Record any missing source, next retry and effect on the decision.

1. **Pull the month.** For each site:

   ```bash
   node "$SKILL_DIR/scripts/review-data.mjs" --site <property> --brand "<brand terms>" \
     --month YYYY-MM --out "$SITE_WORKSPACE/reports/data/scoreboard-YYYY-MM"
   ```

2. **Add outcomes.** The business outcome for the month from its system of record, by the counting rule in `context.md`, against the goal and the same dates last year. Then qualified outcomes from search (signups, demos, bookings, orders) from the product's analytics. With PostHog, the Organic Outcome Bridge in [conversion.md](conversion.md) gives landing-page outcomes. When attribution is missing, write `unknown` and name the gap; a missing number is never zero.
   Where customers enter for different jobs, show the first useful result by job alongside any linked paid and retained customers. Keep optional expansion separate. Mark ambiguous entry intent or missing links unknown. Count overlapping customers once in site totals under the existing counting rule. Use the agreed qualified outcome for the [content gate](content-ops.md#qualified-outcome-gate). A first useful result counts only if it meets that definition.
   For sites tracking AI discovery, repeat the [baseline](ai-search-visibility.md#before-a-change) for the month. Report Google AI clicks within overall clicks, identifiable assistant sessions and their next steps separately. Retain dated exports. State which decision the evidence changes.

3. **Separate delivery and outcomes.** Count opened bets, their finished states (`live`, `package`, `evidence request`) and resolved results (won, lost, killed) from `bets.md`, and distinguish delivery-only wins from measured search/business wins. Report qualified outcomes separately; neither a completed fix nor a lead is automatically a customer. Add actual research/preparation cost and operator handoffs where recorded, with unknowns explicit.
4. **Call the lanes.** Apply the qualified-outcome gate in [content-ops.md](content-ops.md). For each lane: keep, pause, cut or re-point, with clicks per URL, page age, mature observation windows, role and qualified outcomes behind the call (see [review.md](review.md)). The heuristic is not a deletion or publishing quota.
5. **Write** `reports/scoreboard-YYYY-MM.md`:

   ```md
   # SEO scoreboard: <site>, YYYY-MM
   | Clicks | Non-brand clicks (query rows, coverage) | Impressions | Search outcomes | Opened · live / package / evidence request · delivery wins / outcome wins / lost / killed |
   - What worked: <prediction supported, evidence and limits>
   - What we stopped or changed: <one line>
   - Focus next month: <one line>
   ## Lanes
   ```

   For a portfolio request, also write `HUB_ROOT/reports/scoreboard-YYYY-MM.md`: one row per site in scope, and one sentence naming the site that deserves the next SEO hour and why.

Done when every site in scope has a scoreboard with numbers or named unknowns, and any requested hub file ranks the sites.
