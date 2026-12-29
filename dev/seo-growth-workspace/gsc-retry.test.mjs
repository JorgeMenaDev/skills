import assert from "node:assert/strict";
import test from "node:test";
import { queryAll } from "../../skills/growth/seo-growth-workspace/scripts/gsc-fetch.mjs";

const request = { site: "sc-domain:example.com", startDate: "2026-01-01", endDate: "2026-01-02", token: "t" };
const answers = (t, ...list) => {
  let calls = 0;
  t.mock.method(globalThis, "setTimeout", (done) => queueMicrotask(done));
  t.mock.method(globalThis, "fetch", async () => {
    const [status, body] = list[Math.min(calls++, list.length - 1)];
    return new Response(JSON.stringify(body), { status });
  });
  return () => calls;
};
const rows = { rows: [{ clicks: 1, impressions: 2, ctr: 0.5, position: 3 }] };

test("a passing 500 and 429 are repeated and the rows come back", async (t) => {
  const calls = answers(t, [500, { error: "Internal error encountered." }], [429, {}], [200, rows]);
  assert.deepEqual((await queryAll(request)).rows, rows.rows);
  assert.equal(calls(), 3);
});

test("a lasting 500 stops after four tries and keeps Google's message", async (t) => {
  const calls = answers(t, [500, { error: "Internal error encountered." }]);
  await assert.rejects(queryAll(request), /GSC request failed 500: .*Internal error encountered/);
  assert.equal(calls(), 4);
});

test("a 403 stops at once", async (t) => {
  const calls = answers(t, [403, { error: "forbidden" }]);
  await assert.rejects(queryAll(request), /GSC request failed 403/);
  assert.equal(calls(), 1);
});
