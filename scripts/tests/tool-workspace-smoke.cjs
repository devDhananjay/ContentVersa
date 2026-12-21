const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { chromium } = require(process.env.DOCVERSE_PLAYWRIGHT_MODULE || "playwright");

const origin = new URL(process.argv[2] || "http://localhost:3001").origin;
assert.match(origin, /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/);
const compressor = "/tools/docverse/compress-image-20kb";

async function run() {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      acceptDownloads: true,
      serviceWorkers: "block",
      viewport: { width: 390, height: 844 },
    });
    await context.route((url) => /^https?:$/.test(url.protocol), (route) => {
      const request = route.request();
      if (new URL(request.url()).origin !== origin) return route.abort();
      if (request.method() !== "GET") return route.fulfill({ json: { ok: true } });
      return route.continue();
    });
    await context.route("**/api/tools/download-access", (route) => route.fulfill({ json: { allowed: true } }));
    const page = await context.newPage();
    async function open(path) {
      const response = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
      assert.equal(response.status(), 200, path);
      await page.locator(".tool-workspace-hero").first().waitFor();
      await page.waitForFunction(() => {
        const hero = document.querySelector(".tool-workspace-hero");
        return hero && Object.keys(hero).some((key) => key.startsWith("__react"));
      });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Horizontal overflow on ${path}`);
    }

    await open(compressor);
    const save = page.getByRole("button", { name: "Save tool", exact: true });
    await save.click();
    assert.equal(await save.getAttribute("aria-pressed"), "true");
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Save tool", pressed: true }).waitFor();
    await page.getByRole("link", { name: "Saved tools", exact: true }).click();
    await page.waitForURL("**/tools#tool-shortlists");
    await page.locator(`#tool-shortlists a[href="${compressor}"]`).first().waitFor();

    await open(compressor);
    const jpeg = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 420;
      canvas.height = 420;
      const context = canvas.getContext("2d");
      for (let i = 0; i < 210; i += 1) {
        context.fillStyle = i % 2 ? "orange" : "navy";
        context.fillRect(i * 2, 0, 2, 420);
      }
      return canvas.toDataURL("image/jpeg").split(",")[1];
    });
    const buffer = Buffer.from(jpeg, "base64");
    const files = ["first.jpg", "second.jpg", "discard.jpg"].map((name) => ({ name, mimeType: "image/jpeg", buffer }));
    const picker = page.locator('main input[type="file"]').first();
    await picker.setInputFiles(files);
    const queue = page.getByRole("list", { name: "Selected files" });
    await queue.getByRole("button", { name: "Remove discard.jpg" }).click();
    assert.equal(await queue.getByRole("listitem").count(), 2);
    await page.getByRole("button", { name: "Compress images", exact: true }).click();
    const results = page.getByRole("region", { name: "Results", exact: true });
    await results.getByText("2 of 2 processed").waitFor();
    await results.getByLabel("Download filename prefix (optional)").fill("exam-photo");
    const zip = results.getByRole("link", { name: "Download all (2) as ZIP" });
    await zip.waitFor();
    const [archive] = await Promise.all([page.waitForEvent("download"), zip.click()]);
    const zipBytes = await readFile(await archive.path());
    assert.equal(zipBytes.readUInt32BE(0), 0x504b0304);
    assert.ok(zipBytes.includes(Buffer.from("exam-photo-1.jpg")));
    assert.ok(zipBytes.includes(Buffer.from("exam-photo-2.jpg")));
    assert.ok(!zipBytes.includes(Buffer.from("discard")));
    const [image] = await Promise.all([
      page.waitForEvent("download"),
      results.getByRole("link", { name: "Download image", exact: true }).first().click(),
    ]);
    assert.ok((await readFile(await image.path())).length <= 20_000);
    await page.locator('section[aria-labelledby="tool-next-steps"] a[href="/tools/docverse/document-validator"]').waitFor();

    await open("/hi/tools/education/attendance-calculator");
    await page.getByLabel("अब तक हुई कुल कक्षाएँ", { exact: true }).fill("100");
    await page.getByLabel("उपस्थित कक्षाएँ", { exact: true }).fill("70");
    await page.getByText("अगली 20 कक्षाओं में लगातार उपस्थित रहें", { exact: true }).waitFor();

    for (const path of ["/tools/merge-pdf", "/tools/text/text-cleanup", "/tools/developer/json-tools", "/jobs/tools/typing-speed-test", "/goldverse/calculators/jewellery-price-bill", "/documentverse", "/ai"]) {
      await open(path);
      await page.getByRole("heading", { level: 1 }).first().waitFor();
    }
    console.log("Verified shared workspaces, saved-tool navigation, queue removal, renamed ZIP entries, 20 KB output and the Hindi attendance workflow.");
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
