---
name: mcp-design
description: Design MCP servers for agents. Use when building or reviewing a Model Context Protocol server, adding tools, or diagnosing why agents fail to connect, choose a tool, or complete a task. Skip routine use of existing tools.
metadata:
  version: "1.0.0"
---

# MCP design

Start with a request a user would actually make. Identify the caller, workspace, intended effect, and how the agent can tell it succeeded. For a review or plan, keep the product read-only. For a build, implement one complete task through the existing stack before expanding the catalog.

## Trace the operation

- Find the server entry point, negotiated protocol revision, client types and actual tool listing. Follow a representative read and a consequential write through selection, validation, authorization, execution and result. Inventory variants that register tools differently, including local and hosted adapters.
- Map user intent to a shared operation. CLI, UI, jobs and MCP can call the same service with an explicit principal and workspace. Keep transport decoding and response formatting at the edge. Make intentional differences visible, especially actions reserved for a person.
- For a new server, start with the repo's supported SDK and one domain module. Define the input, output, access policy and handler together or derive them from one registry. Register it at the transport boundary. Split by domain as ownership grows. Reuse existing service checks.
- Compare capabilities by outcome. For “schedule this post”, trace creation, status, rescheduling and cancellation. A generic execute tool counts only if the agent can discover its actions, learn the exact arguments and recover from errors.

## Connect and authorize

- Walk setup from the machine running the client. For stdio, check process startup, credential source and clean protocol output. For HTTP, distinguish the endpoint the client consumes from the approval link the person opens. Check local, remote or headless flows the product supports, including cancellation, expiry and reconnect. A cloud client cannot reach the user's localhost.
- Verify the supported auth flow against the negotiated revision and SDK. For OAuth check discovery, resource binding, token audience and scopes. Keep credentials out of model-visible arguments, links in transcripts and errors. Use the client's supported authorization UI.
- Trace each action's required permission to enforcement at invocation, including nested dispatch and batch entries. Derive identity from verified context and check membership and resource ownership server-side. Listing filters and tool annotations help discovery. They cannot enforce access.
- For irreversible or external effects, preserve the product's approval boundary. Bind approval to the exact target and payload. Define what happens if the response is lost before the agent retries.

## Give the model a usable contract

- Compare overlapping tools side by side. State when to choose each, its effect and any prerequisite. Replace vague “wait for a task” with “Wait for background shell tasks. Pass taskIds as an array of shell task IDs. Use thread_wait for delegated work.”
- Inspect the serialized schema the client sees. Match required fields, omission vs null, arrays, enums and identifiers to runtime validation. Give examples for confusable shapes, e.g. `{"taskIds":["job_1"]}`. Check old callers before tightening a contract.
- Return bounded results with stable IDs, status and a cursor or next action where useful. Distinguish accepted work from completion. Keep external content separate from instructions. Give recoverable failures a stable code and a concrete correction. Distinguish invalid input, missing access, missing objects, transient failures and unknown write outcomes. Reconcile an uncertain write before retrying.
- Measure the serialized listing and representative results before changing discovery. Compare bytes and round trips against successful task completion. Use scoped catalogs or progressive discovery when measured gains justify the extra call. Keep full validation behind any compact schema.

## Prove the behavior

1. Inspect the registered tools through a local client or fixture with the real server registration. Exercise valid input, malformed input, denied access and recovery. For writes, simulate a lost response against disposable data and check the resulting state and effect count.
2. Replay a realistic prompt with the actual descriptions and schemas and simulated effects. Record the first tool, arguments, corrections and final state. Include a near miss (“show scheduled posts” must produce zero writes). Turn observed agent mistakes into regression cases. A handler test alone leaves tool selection unverified.
3. In a review, mark each applicable area **verified**, **partial**, **gap** or **unknown**. Cite paths and checks, separate source inspection from runtime evidence, and identify any untested clients. Rank fixes by user impact with a concrete acceptance check and dependency order. Avoid scoring unknowns as failures.
4. In a build, show the before/after task trace, compatibility impact and tests run. Report skipped checks and why. Stop before live effects outside the user's authorization.

## Provenance

This is an independent synthesis. Check the applicable [MCP tools](https://modelcontextprotocol.io/specification/latest/server/tools) and [authorization](https://modelcontextprotocol.io/specification/latest/basic/authorization) specifications for protocol requirements. T3 Code provides examples of [shared operations](https://github.com/pingdotgg/t3code/blob/main/AGENTS.md#hit-every-surface), [connection setup](https://github.com/pingdotgg/t3code/pull/33196), [tool access](https://github.com/pingdotgg/t3code/blob/main/docs/internals/04_environment-auth.md), [argument mistakes](https://github.com/pingdotgg/t3code/pull/47243) and [model evaluations](https://github.com/pingdotgg/t3code/tree/main/evals/mcp-tool-use). Treat its client-specific choices as examples.
