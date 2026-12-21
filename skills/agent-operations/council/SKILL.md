---
name: council
description: Run a three-provider review for 'council' or a scored review with a target such as 'council 9'.
version: 1.1.1
metadata:
  credits:
    - idea: "Three delegates from three providers review until all are satisfied"
      skill: council
      author: Theo Browne
      url: "https://github.com/t3dotgg/tstack/tree/main/skills/council"
---

# Council

Before an audit, address outstanding PR comments, fix known issues, and run
relevant checks. Give council the updated implementation; do not defer known
fixes until reviews return. If the user wants to discard the implementation
and explore new ideas, skip fixes to code being replaced.

Bring in three delegates to help with the user's request, usually for review
or feedback. Use one strong model from each of three different providers, at
high reasoning effort. If the user's instructions name council members, use
those. Otherwise use the defaults in **Members**.

In T3 Code, use `orchestrator_capabilities` to resolve the models, then
`delegate_task` to start one delegate per model in parallel. Elsewhere, use
the harness's subagent tools. If you cannot reach three providers, or a named
member is unavailable, report it instead of substituting.

Give each delegate the request and relevant context. For review or feedback,
keep their work read-only. Collect their responses and summarize the useful
findings, disagreements, and recommended next steps.

Do not wait idle. When a result arrives, check its findings against the code
at once and decide what to fix while the other delegates run. Do not edit
files while a delegate still reviews the same checkout. If the user's
instructions mark a delegate as non-blocking, do not wait for it; treat a
late result as feedback and do not record its score.

For code reviews and `council N`, ask each delegate for a score out of 10.
In `council 9`, for example, each delegate must reach at least 9/10 in the
same round. An average cannot satisfy the target. Ask reviewers to flag
redundant or low-value tests. When direct proof covers a narrow fix or UI
polish, do not deduct points just because it lacks a permanent test.
Count each full review pass as one round.
A fresh review after fixes starts a new round.

Report the results in the thread. If there is a PR, also update its description.
Put this section before the model and harness line at the end:

```markdown
## Council review

Rounds: 2

| Delegate | Round 1 | Round 2 |
| --- | --- | --- |
| Claude Opus 5.6 | 7/10 | 9/10 |
| GPT-6.3 Astra | 8/10 | 10/10 |
| Gemini 4 Neon | 7/10 | 9/10 |
```

If a delegate gives no score, write `no score`. Do not invent one.
If the PR is open, edit the description. Do not post a comment for this.
If there is no PR, put the same results in the final reply only.

Fix verified issues within scope, prove the changes, then start a fresh round.
Finish when all required delegates meet the requested target, or when all are
satisfied if no target was set. A missing score cannot meet a numeric target.
If only nits or out-of-scope requests remain below target, report the gap and
why you stopped. Never add tests or helpers just to raise a score. If review
changes significantly increase PR size, stop and ask the user before continuing.

## Members

Use these three providers at high reasoning effort unless the user specifies other members. Keep GPT on review and research tasks. Route Claude through the pool and Gemini through Antigravity.

- Claude Opus 5.6: `{providerInstanceId: "claudePool", model: "claude-opus-5-6", options: {effort: "high"}}`
- GPT-6.3 Astra: `{providerInstanceId: "codex", model: "gpt-6.3-astra", options: {reasoningEffort: "high"}}`
- Gemini 4 Neon: `{providerInstanceId: "antigravity", model: "gemini-4-neon", options: {thought_level: "high"}}`

## Dispatch in T3 Code

`delegate_task`, `mode: async`, `runtimeMode: "full-access"`, role `review` for a review and `research` otherwise. Each delegate gets the same self-contained brief at `/tmp/council/<slug>/brief.md`, writes only under `/tmp/council/<slug>/<model>/`, and is told to verify the facts in the brief. End the turn and let T3 wake the thread; never poll.

## Record

The `## Council review` table goes in the PR description. A decision the user takes on the council's advice goes in the PR's `## Decisions` section. Optionally append a one-line summary of what the council caught to your workspace's decision log.
