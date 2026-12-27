const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { chromium, webkit } = require(process.env.DOCVERSE_PLAYWRIGHT_MODULE || "playwright");
const { PDFDocument, StandardFonts } = require("pdf-lib");

const origin = new URL(process.argv[2] || "http://localhost:3001").origin;
assert.match(origin, /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/);
const imagePath = "/tools/docverse/compress-image-20kb";

async function openFileTool(page, path) {
  const response = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
  assert.equal(response.status(), 200, path);
  await page.waitForFunction(() => {
    const input = document.querySelector("main input[type=file]");
    return input && Object.keys(input).some((key) => key.startsWith("__react"));
  });
  return page.locator("main input[type=file]").first();
}

async function download(page, action, destination) {
  const [result] = await Promise.all([page.waitForEvent("download"), action.click()]);
  await result.saveAs(destination);
  return fs.readFile(destination);
}

function verifyJpeg(bytes) {
  assert.ok(bytes.length <= 20_000, `${bytes.length} bytes exceeded the preset`);
  assert.equal(bytes.readUInt16BE(0), 0xffd8);
}

async function verifyPhoto(page, directory) {
  const input = await openFileTool(page, imagePath);
  const sample = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 700;
    const context = canvas.getContext("2d");
    const pixels = context.createImageData(canvas.width, canvas.height);
    let seed = 7;
    for (let offset = 0; offset < pixels.data.length; offset += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      pixels.data.set([seed >>> 24, seed >>> 16, seed >>> 8, 255], offset);
    }
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.9).split(",")[1];
  });
  const paths = ["fixture-one.jpg", "fixture-two.jpg"].map((name) => join(directory, name));
  await Promise.all(paths.map((path) => fs.writeFile(path, Buffer.from(sample, "base64"))));
  await input.setInputFiles(paths);
  await page.getByRole("button", { name: "Compress images", exact: true }).click();
  await page.getByText("Before", { exact: true }).first().waitFor();
  await page.waitForFunction(() => {
    const previews = [...document.querySelectorAll('figure img[src^="blob:"]')];
    return previews.length === 4 && previews.every((img) => img.complete && img.naturalWidth > 0);
  });
  const dimensions = await page.locator('figure img[src^="blob:"]').first().evaluate((img) =>
    [img.naturalWidth, img.naturalHeight],
  );
  assert.deepEqual(dimensions, [206, 240]);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  const jpg = await download(page, page.getByRole("link", { name: "Download image", exact: true }).first(), join(directory, "output.jpg"));
  verifyJpeg(jpg);
  const decoded = await page.evaluate(async (base64) => {
    const image = new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: "image/jpeg" });
    const bitmap = await createImageBitmap(image);
    const size = [bitmap.width, bitmap.height];
    bitmap.close();
    return size;
  }, jpg.toString("base64"));
  assert.ok(decoded.every((dimension) => dimension > 0));

  const zipPath = join(directory, "output.zip");
  await download(page, page.getByText("Download all (2) as ZIP", { exact: true }), zipPath);
  execFileSync("unzip", ["-tq", zipPath]);
  const entries = execFileSync("unzip", ["-Z1", zipPath], { encoding: "utf8" }).trim().split("\n");
  assert.equal(entries.length, 2);
  for (const entry of entries) verifyJpeg(execFileSync("unzip", ["-p", zipPath, entry]));

  const share = await page.locator("main").getByRole("link", { name: "Share on WhatsApp", exact: true }).getAttribute("href");
  const text = new URL(share).searchParams.get("text");
  assert.ok(text.includes("https://contentverse.co.in" + imagePath));
  assert.ok(!text.includes("fixture-one"));
  await page.goto(origin + "/hi" + imagePath, { waitUntil: "domcontentloaded" });
  const localizedShare = await page.locator("main").getByRole("link", { name: /WhatsApp पर शेयर/ }).getAttribute("href");
  assert.ok(new URL(localizedShare).searchParams.get("text").includes("https://contentverse.co.in/hi" + imagePath));
  return jpg.length;
}

async function verifyPdf(page, directory) {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  for (let index = 0; index < 8; index++) {
    document.addPage().drawText(`ContentVerse fixture page ${index + 1}`, { font, y: 450 });
  }
  const original = Buffer.from(await document.save({ useObjectStreams: false }));
  const inputPath = join(directory, "fixture.pdf");
  await fs.writeFile(inputPath, original);

  const input = await openFileTool(page, "/tools/compress-pdf");
  await input.setInputFiles(inputPath);
  await page.getByLabel("Target size in KB (optional)").fill("1");
  let autoDownloads = 0;
  const countDownload = () => { autoDownloads++; };
  page.on("download", countDownload);
  await page.getByRole("button", { name: "Compress PDF", exact: true }).click();
  const fallback = page.getByRole("button", { name: "Download smaller PDF anyway" });
  await fallback.waitFor();
  assert.equal(autoDownloads, 0);
  page.off("download", countDownload);

  const output = await download(page, fallback, join(directory, "output.pdf"));
  assert.ok(output.length > 1024 && output.length < original.length);
  assert.equal((await PDFDocument.load(output)).getPageCount(), 8);
  return [original.length, output.length];
}

async function run(engine, width) {
  const directory = await fs.mkdtemp(join(tmpdir(), "cv-audit-files-"));
  try {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({ viewport: { width, height: 844 }, acceptDownloads: true, serviceWorkers: "block" });
      await context.route((url) => ["http:", "https:"].includes(url.protocol), (route) => {
        const request = route.request();
        if (new URL(request.url()).origin !== origin) return route.abort();
        if (new URL(request.url()).pathname === "/api/tools/download-access") return route.fulfill({ json: { allowed: true } });
        if (request.method() === "POST") return route.fulfill({ json: { ok: true } });
        return route.continue();
      });
      const page = await context.newPage();
      const jpgBytes = await verifyPhoto(page, directory);
      const [pdfBefore, pdfAfter] = await verifyPdf(page, directory);
      console.log(engine.name(), { width, jpgBytes, pdfBefore, pdfAfter });
    } finally {
      await browser.close();
    }
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
}

(async () => {
  await run(chromium, 390);
  await run(webkit, 320);
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
