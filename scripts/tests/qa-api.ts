import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { PDFDocument, StandardFonts } from "pdf-lib";

const origin = new URL(process.env.QA_ORIGIN || "http://127.0.0.1:3087");
assert.equal(origin.protocol, "http:");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname));

function request(path: string, init: RequestInit = {}) {
  return fetch(new URL(path, origin), { signal: AbortSignal.timeout(20_000), ...init });
}

function upload(file?: File) {
  const body = new FormData();
  if (file) body.append("file", file);
  return request("/api/tools/pdf-extract", { method: "POST", body });
}

async function fixture(name: string, pages: number, text?: string) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (let number = 1; number <= pages; number++) {
    const page = pdf.addPage();
    if (text) page.drawText(`${text} ${number}`, { font });
  }
  return new File([Uint8Array.from(await pdf.save())], name, { type: "application/pdf" });
}

test("PDF extraction preserves selectable text and original page order", async () => {
  const response = await upload(await fixture("QA समीक्षा (1).pdf", 2, "ContentVerse QA page"));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const { pages, text } = await response.json();
  assert.equal(pages, 2);
  assert.equal(text.replace(/\s+/g, " "), "ContentVerse QA page 1 ContentVerse QA page 2");
});

test("multipart wrapping preserves a valid PDF at the 10 MiB upload limit", async () => {
  const pdf = await PDFDocument.create();
  pdf.addPage().drawText("Size limit fixture");
  await pdf.attach(randomBytes(10 * 1024 * 1024 - 20_000), "fixture.bin");
  const bytes = await pdf.save();
  const padding = new Uint8Array(10 * 1024 * 1024 - bytes.length).fill(32);
  const file = new File([Uint8Array.from(bytes), padding], "limit.pdf", { type: "application/pdf" });
  assert.equal(file.size, 10 * 1024 * 1024);
  const response = await upload(file);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { text: "Size limit fixture", pages: 1 });
});

test("PDF extraction distinguishes empty, invalid, corrupt and unsupported PDFs", async () => {
  assert.equal((await upload()).status, 400);
  assert.equal((await upload(new File([], "empty.pdf", { type: "application/pdf" }))).status, 400);
  assert.equal((await upload(new File(["plain text"], "wrong.pdf", { type: "application/pdf" }))).status, 400);
  assert.equal((await upload(new File(["%PDF-1.7\nTruncated"], "corrupt.pdf", { type: "application/pdf" }))).status, 422);
  assert.equal((await upload(await fixture("blank.pdf", 1))).status, 422);
  assert.equal((await upload(await fixture("many-pages.pdf", 101, "Page"))).status, 422);
  assert.equal((await upload(new File([new Uint8Array(10 * 1024 * 1024 + 1)], "large.pdf"))).status, 413);
  const badRequest = await request("/api/tools/pdf-extract", { method: "POST", body: "plain text" });
  assert.equal(badRequest.status, 400);
  assert.equal((await badRequest.json()).error, "Choose a PDF file.");
});

test("site search returns the expected catalog path and an empty-query response", async () => {
  const response = await request("/api/site-search?q=JSON%20formatter");
  assert.equal(response.status, 200);
  const { query, total, hits } = await response.json();
  assert.equal(query, "JSON formatter");
  assert.ok(total > 0);
  assert.ok(hits.some((hit: { href: string }) => hit.href === "/tools/developer/json-tools"));
  const empty = await request("/api/site-search?q=%20");
  assert.deepEqual(await empty.json(), { query: "", hits: [] });
});

for (const [path, error] of [
  ["/api/tools/ifsc", "code query param required"],
  ["/api/tools/pincode", "pincode query param required"],
  ["/api/tools/currency?amount=-1", "Invalid amount"],
  ["/api/tools/holidays?year=invalid", "Invalid year"],
] as const) {
  test(`${path} validates its public input`, async () => {
    const response = await request(path);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, error);
  });
}

test("download access grants three guest exports and gives a sign-in response on the fourth", async () => {
  let cookie: string | undefined;
  for (let index = 0; index < 4; index++) {
    const response = await request("/api/tools/download-access", {
      method: "POST",
      headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
      body: "{}",
    });
    if (index < 3) {
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { allowed: true, remaining: 2 - index });
    } else {
      assert.equal(response.status, 403);
      assert.deepEqual(await response.json(), { allowed: false, signInRequired: true });
    }
    cookie ??= response.headers.getSetCookie().find((value) => value.startsWith("cv_tool_guest="))?.split(";")[0];
    assert.ok(cookie);
  }
});
