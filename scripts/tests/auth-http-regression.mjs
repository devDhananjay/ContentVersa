import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";

function localOrigin(value) {
  const { origin, protocol, hostname } = new URL(value);
  assert.equal(protocol, "http:");
  assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(hostname));
  return origin;
}

const origin = localOrigin(process.env.QA_ORIGIN || "http://127.0.0.1:3087");
const offlineOrigin = localOrigin(process.env.QA_OFFLINE_ORIGIN || "http://127.0.0.1:3089");
const registration = {
  name: "QA Fixture",
  username: `qa_${randomUUID().slice(0, 8)}`,
  email: `${randomUUID()}@example.invalid`,
  password: "synthetic-qa-password",
};
const credentials = { email: registration.email, password: registration.password };

function post(host, action, body, cookie) {
  return fetch(`${host}/api/auth/${action}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: typeof body === "string" ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
}

test("registration, duplicate validation, credential verification, session and logout", async () => {
  const created = await post(origin, "sign-up", registration);
  assert.equal(created.status, 200);
  assert.deepEqual(await created.json(), { ok: true });
  assert.equal((await post(origin, "sign-up", registration)).status, 409);
  assert.equal((await post(origin, "sign-in", { ...credentials, password: "invalid-password" })).status, 401);
  const signedIn = await post(origin, "sign-in", credentials);
  assert.equal(signedIn.status, 200);
  const cookie = signedIn.headers.getSetCookie().find((value) => value.startsWith("cv_session="));
  assert.ok(cookie);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=lax/i);
  const session = await fetch(`${origin}/api/auth/me`, { headers: { cookie: cookie.split(";")[0] } });
  assert.equal(session.status, 200);
  assert.equal((await session.json()).user.email, registration.email);
  const signedOut = await post(origin, "sign-out", {}, cookie.split(";")[0]);
  assert.equal(signedOut.status, 200);
  assert.match(signedOut.headers.get("set-cookie") ?? "", /Max-Age=0/i);
  assert.deepEqual(await (await fetch(`${origin}/api/auth/me`)).json(), { user: null });
});

test("mixed-case registration can sign in by email and username", async () => {
  const mixed = {
    ...registration,
    username: `Mixed_${registration.username}`,
    email: `Mixed.${registration.email}`,
  };
  assert.equal((await post(origin, "sign-up", mixed)).status, 200);
  for (const identifier of [mixed.email, mixed.username.toUpperCase()]) {
    assert.equal((await post(origin, "sign-in", { email: identifier, password: mixed.password })).status, 200);
  }
  assert.equal((await post(origin, "sign-up", { ...mixed, username: `alternate_${mixed.username}`, email: mixed.email.toLowerCase() })).status, 409);
  assert.equal((await post(origin, "sign-up", { ...mixed, username: mixed.username.toLowerCase(), email: `alternate.${mixed.email}` })).status, 409);
});

test("concurrent registration of one identifier creates a single account", async () => {
  const account = { ...registration, email: `race.${registration.email}`, username: `race_${registration.username}` };
  const all = await Promise.all([post(origin, "sign-up", account), post(origin, "sign-up", account)]);
  assert.deepEqual(all.map(({ status }) => status).sort(), [200, 409]);
});

for (const [action, fixture] of [["sign-in", credentials], ["sign-up", registration]]) {
  test(`${action} reports unavailable authentication without issuing a session`, async () => {
    const response = await post(offlineOrigin, action, fixture);
    assert.equal(response.status, 503);
    assert.ok(response.headers.getSetCookie().every((value) => !value.startsWith("cv_session=")));
  });

  test(`${action} rejects malformed JSON as a client error`, async () => {
    const response = await post(origin, action, "{");
    assert.equal(response.status, 400);
    assert.ok(response.headers.getSetCookie().every((value) => !value.startsWith("cv_session=")));
  });
}
