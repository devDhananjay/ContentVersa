import assert from "node:assert/strict";
import { test } from "node:test";

const origin = new URL(process.env.QA_OFFLINE_ORIGIN || "http://127.0.0.1:3089");
assert.match(origin.origin, /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/);

test("a stalled provider still allows the complete tool HTML to finish", async () => {
  const response = await fetch(new URL("/tools/age-calculator", origin), {
    headers: { "user-agent": "Googlebot" },
    signal: AbortSignal.timeout(8_000),
  });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Age Calculator/);
  assert.match(html, /<\/html>\s*$/);
});
