# research — vendored from mattpocock/skills + local additions

This skill is a copy of [mattpocock/skills → skills/engineering/research](https://github.com/mattpocock/skills/tree/main/skills/engineering/research), plus our own additions. Keep both intact when updating.

Promoted from a vendored install in the Matias profile on 2026-08-05, when the local copy routed the background run through `crew-dispatch`. That edit was removed on 2026-09-22: the Matias crew lane is now opt-in, so the opening paragraph is Matt's again.

**Last synced:** upstream commit `c55ee46` (2026-09-18). Our opening paragraph went back to Matt's on 2026-09-22 and became ours again on 2026-12-23: Matt's always starts a background agent, even for a small lookup.

## What's Matt's vs ours

| File | Provenance |
|---|---|
| `SKILL.md` | Matt's, except the opening paragraph and the line introducing the job |
| `agents/openai.yaml` | Matt's, verbatim |
| `README.md` | Ours (this file) |

## How to update to Matt's latest

1. Diff upstream `skills/engineering/research/SKILL.md` against ours.
2. Take upstream's changes, keeping our opening paragraph and the line introducing the job.
3. Copy `agents/openai.yaml` over ours, wholesale.
4. Update the **Last synced** commit hash above, commit, push.
