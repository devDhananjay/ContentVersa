const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { chromium, webkit } = require(process.env.DOCVERSE_PLAYWRIGHT_MODULE || "playwright");
const { PDFDocument, PDFName } = require("pdf-lib");

const origin = new URL(process.argv[2] || "http://localhost:3001").origin;
assert.match(origin, /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/);
const timeout = 7500;
const filters = process.argv[3]?.split(",") ?? [];
const docs = "/tools/docverse";

async function file(page, input, index = 0) {
  await page.locator('main input[type="file"]').nth(index).setInputFiles(input);
}

async function download(page, action, exportLink) {
  if (exportLink) await action.click();
  const [item] = await Promise.all([page.waitForEvent("download", { timeout }), (exportLink || action).click()]);
  return readFile(await item.path());
}

const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const link = (page, name) => page.getByRole("link", { name, exact: typeof name === "string" });
async function visible(page, text) {
  await page.getByText(text, { exact: typeof text === "string" }).first().waitFor({ timeout });
}

async function makePdf(name, widths) {
  const pdf = await PDFDocument.create();
  for (const width of widths) pdf.addPage([width, 450]);
  return { name, mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()) };
}

async function makeImage(page, type, name) {
  const data = await page.evaluate((mime) => {
    const c = document.createElement("canvas");
    c.width = 420;
    c.height = 540;
    const context = c.getContext("2d");
    context.fillStyle = "#f60";
    context.fillRect(0, 0, 420, 540);
    context.fillStyle = "#068";
    context.fillRect(60, 75, 200, 270);
    return c.toDataURL(mime).split(",")[1];
  }, type);
  return { name, mimeType: type, buffer: Buffer.from(data, "base64") };
}

async function decodedImage(page, bytes, mime, point) {
  return page.evaluate(async ({ base64, type, sample }) => {
    const data = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
    const image = await createImageBitmap(new Blob([data], { type }));
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    image.close();
    return {
      width: canvas.width,
      height: canvas.height,
      pixel: sample ? [...context.getImageData(...sample, 1, 1).data] : undefined,
    };
  }, { base64: bytes.toString("base64"), type: mime, sample: point });
}

async function selectablePdf(name, text) {
  const pdf = await PDFDocument.create();
  pdf.addPage().drawText(text);
  return { name, mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()) };
}

const imageFormats = [
  ["jpg-to-png", "jpg", "png"],
  ["png-to-jpg", "png", "jpg"],
  ["jpg-to-webp", "jpg", "webp"],
  ["webp-to-jpg", "webp", "jpg"],
  ["svg-to-png", "svg", "png"],
];

function checkFormat(bytes, format) {
  if (format === "png") assert.equal(bytes.readUInt32BE(0), 0x89504e47);
  if (format === "jpg") assert.equal(bytes.readUInt16BE(0), 0xffd8);
  if (format === "webp") assert.equal(bytes.subarray(8, 12).toString(), "WEBP");
}

async function run() {
  const browser = await (process.env.DOCVERSE_HEIC_FIXTURE ? webkit : chromium).launch();
  const evidence = {};
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true, serviceWorkers: "block" });
    await context.addInitScript(() => localStorage.setItem("cv.cookie.consent.v1", "essential"));
    await context.route((url) => ["http:", "https:"].includes(url.protocol), (route) => {
      const request = route.request();
      const target = new URL(request.url());
      if (target.origin !== origin) return route.abort();
      if (target.pathname === "/api/tools/download-access") return route.fulfill({ json: { allowed: true } });
      if (request.method() === "POST" && target.pathname !== "/api/tools/pdf-extract") return route.fulfill({ json: { ok: true } });
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(timeout);
    async function test(path, detail, exercise) {
      if (filters.length && !filters.some((filter) => path.includes(filter))) return;
      try {
        const response = await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 35_000 });
        assert.equal(response.status(), 200);
        if (!process.env.DOCVERSE_HEIC_FIXTURE) {
          await page.waitForFunction(() => {
            const root = document.querySelector("main");
            return root && Object.keys(root).some((key) => key.startsWith("__react"));
          });
        }
        await exercise();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Page overflows the viewport");
        evidence[path.replace(/^\/hi(?=\/)/, "")] = { status: "Browser fixture passed", detail };
        console.error("PASS", path);
      } catch (error) {
        evidence[path.replace(/^\/hi(?=\/)/, "")] = { status: "Browser fixture needs review", detail: String(error).split("\n")[0] };
        console.error("REVIEW", path, String(error).split("\n").slice(0, 7).join("\n"));
      }
    }
    const source = await makePdf("pages.pdf", [200, 300, 400]);
    const other = await makePdf("cover.pdf", [500]);
    const images = {
      jpg: { name: "fixture.jpg", mimeType: "image/jpeg" },
      png: { name: "fixture.png", mimeType: "image/png" },
      webp: { name: "fixture.webp", mimeType: "image/webp" },
      svg: { name: "fixture.svg", mimeType: "image/svg+xml", buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="540"><rect width="420" height="540" fill="orange"/></svg>') },
    };

    if (process.env.DOCVERSE_HEIC_FIXTURE) {
      await test(`${docs}/heic-to-jpg`, "Converted an actual 192×192 HEIC into a valid JPEG in WebKit.", async () => {
        const picker = page.locator('main input[type="file"]').first();
        assert.match(await picker.getAttribute("accept"), /\.heic/);
        const input = { name: "synthetic.heic", mimeType: "image/heic", buffer: await readFile(process.env.DOCVERSE_HEIC_FIXTURE) };
        await page.waitForLoadState("networkidle");
        await file(page, input);
        await visible(page, "synthetic.heic");
        const bytes = await download(page, button(page, "Compress images"), link(page, "Download image"));
        checkFormat(bytes, "jpg");
        const { width, height } = await decodedImage(page, bytes, "image/jpeg");
        assert.deepEqual([width, height], [192, 192]);
      });
    }
    await test("/tools/merge-pdf", "Two PDFs exported as one four-page document in selected order.", async () => {
      await file(page, [other, source]);
      const bytes = await download(page, button(page, "Merge & download"));
      assert.deepEqual((await PDFDocument.load(bytes)).getPages().map((p) => p.getWidth()), [500, 200, 300, 400]);
    });
    await test("/tools/split-pdf", "Pages 2–3 exported as two pages in order.", async () => {
      await file(page, source);
      await page.getByLabel("From page", { exact: true }).fill("2");
      await page.getByLabel(/To page/).fill("3");
      const bytes = await download(page, button(page, "Extract & download"));
      assert.deepEqual((await PDFDocument.load(bytes)).getPages().map((p) => p.getWidth()), [300, 400]);
    });
    images.jpg = await makeImage(page, images.jpg.mimeType, images.jpg.name);
    images.png = await makeImage(page, images.png.mimeType, images.png.name);
    images.webp = await makeImage(page, images.webp.mimeType, images.webp.name);
    await test("/tools/images-to-pdf", "A JPG and PNG produced a two-page PDF.", async () => {
      await file(page, [images.jpg, images.png]);
      const bytes = await download(page, button(page, "Create PDF & download"));
      assert.equal((await PDFDocument.load(bytes)).getPageCount(), 2);
    });
    for (const [slug, inputFormat, outputFormat] of imageFormats) {
      await test(`${docs}/${slug}`, `Downloaded ${outputFormat.toUpperCase()} was checked by file signature and decoded dimensions.`, async () => {
        await file(page, images[inputFormat]);
        const bytes = await download(page, button(page, "Compress images"), link(page, "Download image"));
        checkFormat(bytes, outputFormat);
        const dimensions = await page.evaluate(async ({ base64, format }) => {
          const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
          const decoded = await createImageBitmap(new Blob([bytes], { type: `image/${format === "jpg" ? "jpeg" : format}` }));
          const dimensions = [decoded.width, decoded.height];
          decoded.close();
          return dimensions;
        }, { base64: bytes.toString("base64"), format: outputFormat });
        assert.deepEqual(dimensions, [420, 540]);
      });
    }
    for (const slug of ["rotate-pdf", "remove-pdf-pages", "extract-pdf-pages"]) {
      await test(`${docs}/${slug}`, "Export verified using individual PDF page widths and rotation from a three-page fixture.", async () => {
        await file(page, source);
        if (slug === "rotate-pdf") await button(page, "Rotate page 2 clockwise").click();
        else await page.getByRole("checkbox", { name: "Keep page 2", exact: true }).uncheck();
        const bytes = await download(page, button(page, "Create PDF"), link(page, "Download PDF"));
        const pages = (await PDFDocument.load(bytes)).getPages();
        assert.deepEqual(pages.map((p) => p.getWidth()), slug === "rotate-pdf" ? [200, 300, 400] : [200, 400]);
        if (slug === "rotate-pdf") assert.equal(pages[1].getRotation().angle, 90);
      });
    }
    for (const slug of ["pdf-page-numbers", "pdf-watermark"]) {
      await test(`${docs}/${slug}`, "Three pages preserved and the exported PDF contains text resources on every page after stamping.", async () => {
        await file(page, source);
        if (slug === "pdf-page-numbers") await page.getByRole("checkbox", { name: "Add page numbers", exact: true }).check();
        else await page.getByLabel("Watermark text (optional)", { exact: true }).fill("Audit fixture");
        const bytes = await download(page, button(page, "Create PDF"), link(page, "Download PDF"));
        const pages = (await PDFDocument.load(bytes)).getPages();
        assert.equal(pages.length, 3);
        assert.ok(pages.every((p) => p.node.Resources()?.has(PDFName.of("Font"))));
      });
    }
    await test(`${docs}/document-validator`, "A 1,025-byte PDF failed at 1 KiB and passed immediately when the limit changed to 2 KiB.", async () => {
      const small = await makePdf("over-limit.pdf", [200]);
      assert.ok(small.buffer.length < 1025);
      const sized = { ...small, buffer: Buffer.concat([small.buffer, Buffer.alloc(1025 - small.buffer.length, 32)]) };
      await page.getByLabel("Min Size (KB)").fill("0");
      await page.getByLabel("Max Size (KB)").fill("1");
      await file(page, sized);
      await visible(page, "File size (1025 bytes) exceeds maximum 1 KB.");
      await visible(page, /1 page\(s\)/);
      await page.getByLabel("Max Size (KB)").fill("2");
      await visible(page, "Passes all configured limits");
      assert.equal(await page.getByText(/exceeds maximum/).count(), 0);
    });
    await test("/tools/uuid-generator", "Generated ten distinct UUID v4 strings and verified version and variant bits.", async () => {
      await button(page, "Generate 10").click();
      const values = await page.getByRole("main").locator("ul li").filter({ hasText: /^[a-f0-9-]{36}$/ }).allTextContents();
      assert.equal(new Set(values).size, 10);
      assert.ok(values.every((value) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value)));
    });
    await test("/tools/english-hindi-translator", "Client fell back to the tool API on provider failure and rendered a mocked Hindi translation.", async () => {
      await page.route("**/api/tools/translate", async (route) => {
        assert.deepEqual(route.request().postDataJSON(), { text: "Good morning", langpair: "en|hi" });
        await route.fulfill({ json: { translation: "सुप्रभात", source: "fixture" } });
      });
      try {
        await page.locator("#src").fill("Good morning");
        await page.locator("#dst").getByText("सुप्रभात", { exact: true }).waitFor();
      } finally {
        await page.unroute("**/api/tools/translate");
      }
    });
    await test("/moneyverse", "Mocked signed-in summary recovered from an API failure, ignored a stale month, and refreshed the selected month after a budget change.", async () => {
      const summary = "**/api/moneyverse/summary?*";
      const budgets = "**/api/moneyverse/budgets";
      const auth = "**/api/auth/me";
      const requests = [];
      let updated = false;
      await page.route(auth, (route) => route.fulfill({ json: { user: {
        sub: "qa-user", name: "QA User", email: "qa@example.test", username: "qa", role: "USER",
      } } }));
      await page.route(budgets, (route) => {
        assert.equal(route.request().method(), "PUT");
        updated = true;
        return route.fulfill({ json: { ok: true, summary: { month: "2031-01", totalSpent: 9999 } } });
      });
      let releaseStale;
      const stale = new Promise((resolve) => { releaseStale = resolve; });
      let resolveStale;
      const staleFinished = new Promise((resolve) => { resolveStale = resolve; });
      await page.route(summary, async (route) => {
        const month = new URL(route.request().url()).searchParams.get("month");
        const index = requests.push(month);
        if (index === 2) await stale;
        if (index === 4) return route.fulfill({ status: 503, json: { error: "summary_unavailable" } });
        await route.fulfill({ json: {
          month, loggedIn: true, totalSpent: updated ? 777 : index === 2 ? 222 : 333,
          expenseCount: 1, budgets: [], byCategory: [], expenses: [], reminders: [],
          totalBudget: 0, budgetRemaining: 0,
        } }).catch((error) => {
          if (index !== 2) throw error;
        }).finally(() => {
          if (index === 2) resolveStale();
        });
      });
      try {
        await page.reload({ waitUntil: "domcontentloaded" });
        await visible(page, "₹333");
        await Promise.all([
          page.waitForRequest((request) => request.url().includes("/api/moneyverse/summary?month=")),
          button(page, "Previous month").click(),
        ]);
        await button(page, "Previous month").click();
        await visible(page, "₹333");
        assert.equal(requests.length, 3);
        releaseStale();
        await staleFinished;
        assert.equal(await page.getByText("₹222", { exact: true }).count(), 0);
        await button(page, "Next month").click();
        await visible(page, "The monthly overview could not be loaded.");
        await button(page, "Try again").click();
        await visible(page, "₹333");
        const planner = page.locator("#budget-planner");
        await planner.getByRole("spinbutton").first().fill("500");
        await planner.getByRole("button", { name: "Set", exact: true }).first().click();
        await visible(page, "₹777");
        assert.equal(requests.at(-1), requests.at(-2));
        assert.equal(await page.getByText("₹9,999", { exact: true }).count(), 0);
      } finally {
        releaseStale();
        await page.unroute(summary);
        await page.unroute(budgets);
        await page.unroute(auth);
      }
    });
    const nearbyRoutes = ["places", "hotels", "restaurants", "hospitals", "schools", "atms"];
    for (const category of nearbyRoutes) {
      await test(`/tools/nearby-${category}`, `Verified ${category} request category, result and provider failure with mock data.`, async () => {
        const pattern = "**/api/tools/nearby?*";
        let fail = false;
        let categorySent;
        await page.route(pattern, (route) => {
          categorySent = new URL(route.request().url()).searchParams.get("category");
          return fail
            ? route.fulfill({ status: 502, json: { error: "Nearby fixture provider unavailable" } })
            : route.fulfill({ json: { center: { address: "Fixture Delhi" }, places: [{ name: "Fixture result", address: "Example address", distanceKm: 1.2 }] } });
        });
        try {
          await page.locator("#nearby-location").fill("Fixture Delhi");
          await button(page, "Search nearby").click();
          await visible(page, "Fixture result");
          assert.equal(categorySent, category);
          fail = true;
          await button(page, "Search nearby").click();
          await visible(page, "Nearby fixture provider unavailable");
          assert.equal(await page.getByText("Fixture result", { exact: true }).count(), 0);
        } finally {
          await page.unroute(pattern);
        }
      });
    }
    const networkFixtures = [
      {
        slug: "geo-location", api: "geocode", button: "Reverse geocode address",
        fields: { "#lat": "28.61", "#lng": "77.20" },
        json: { displayName: "Fixture geocoded address" }, expected: "Fixture geocoded address",
      },
      {
        slug: "ifsc-finder", api: "ifsc", button: "Find branch", fields: { "#ifsc": "TEST0001234" },
        json: { ok: true, data: { bank: "Fixture bank", ifsc: "TEST0001234", branch: "Test branch", city: "Fixture city" } },
        expected: "Fixture bank",
      },
      {
        slug: "pincode-finder", api: "pincode", button: "Search", fields: { "#pincode": "110001" },
        json: { ok: true, data: { pincode: "110001", offices: [{ name: "Fixture post office", district: "Fixture district", state: "Fixture state" }] } },
        expected: "Fixture post office",
      },
      {
        slug: "currency-converter", api: "currency", button: "Convert", fields: { "#amount": "10" },
        json: { rate: 0.025, result: 0.25, date: "2026-12-16" }, expected: "0.25 USD",
      },
    ];
    for (const fixture of networkFixtures) {
      await test(`/tools/${fixture.slug}`, "Rendered a synthetic provider result and cleared it on API failure.", async () => {
        const pattern = `**/api/tools/${fixture.api}?*`;
        let status = 200;
        await page.route(pattern, (route) => route.fulfill({
          status, json: status === 200 ? fixture.json : { error: "Fixture service unavailable" },
        }));
        try {
          for (const [selector, value] of Object.entries(fixture.fields)) await page.locator(selector).fill(value);
          await button(page, fixture.button).click();
          await visible(page, fixture.expected);
          status = 502;
          await button(page, fixture.button).click();
          await visible(page, "Fixture service unavailable");
          assert.equal(await page.getByText(fixture.expected, { exact: true }).count(), 0);
        } finally {
          await page.unroute(pattern);
        }
      });
    }
    await test("/tools/weather", "Displayed synthetic city conditions and a forecast, then cleared results after a provider error.", async () => {
      const pattern = "**/api/tools/weather?*";
      await page.route(pattern, (route) => {
        const city = new URL(route.request().url()).searchParams.get("city");
        return city === "Delhi"
          ? route.fulfill({ json: {
              place: { name: "Fixture Delhi" },
              current: { temperature_2m: 25, relative_humidity_2m: 50, weather_code: 0, wind_speed_10m: 4 },
              daily: { time: ["2026-12-16"], temperature_2m_min: [20], temperature_2m_max: [28], precipitation_sum: [0], weather_code: [0] },
            } })
          : route.fulfill({ status: 502, json: { error: "Fixture weather unavailable" } });
      });
      try {
        await page.reload({ waitUntil: "domcontentloaded" });
        await visible(page, "Fixture Delhi");
        await visible(page, "20° / 28°");
        await page.getByLabel("City", { exact: true }).fill("Fixture unknown city");
        await button(page, "Check weather").click();
        await visible(page, "Fixture weather unavailable");
        assert.equal(await page.getByText("Fixture Delhi", { exact: true }).count(), 0);
      } finally {
        await page.unroute(pattern);
      }
    });
    await test("/tools/fuel-price", "Rendered a synthetic petrol price and source date, then cleared the price for an unmatched city.", async () => {
      const pattern = "**/api/tools/fuel-price?*";
      await page.route(pattern, (route) => {
        const city = new URL(route.request().url()).searchParams.get("q");
        return route.fulfill({ json: { results: city === "Fixture City" ? [{
          city, state: "Fixture State", date: "2026-12-16", rates: [{ fuel: "Petrol", price: 100.25 }],
        }] : [] } });
      });
      try {
        await page.locator("#fuel-city").fill("Fixture City");
        await visible(page, "₹100.25");
        await visible(page, "Data date: 2026-12-16");
        await page.locator("#fuel-city").fill("Unknown Fixture City");
        await visible(page, /No fuel prices found for .*Unknown Fixture City/);
        assert.equal(await page.getByText("₹100.25", { exact: true }).count(), 0);
      } finally {
        await page.unroute(pattern);
      }
    });
    await test("/tools/india/sunrise-sunset-aqi", "A date change updated the local solar calculation. Synthetic AQI success and official-link fallback both rendered.", async () => {
      const pattern = "**/api/tools/aqi?*";
      let fail = false;
      await page.route(pattern, (route) => route.fulfill({
        status: fail ? 502 : 200,
        json: fail ? { ok: false, error: "Fixture AQI unavailable" } : { ok: true, usAqi: 57, pm25: 10, pm10: 20, source: "Fixture" },
      }));
      try {
        await page.reload({ waitUntil: "domcontentloaded" });
        await visible(page, "US AQI: 57");
        const date = page.getByLabel("Date (for Sunrise & Sunset)", { exact: true });
        const sunrise = page.getByText(/^Sunrise:/).first();
        await date.fill("2026-06-21");
        const summer = await sunrise.innerText();
        assert.match(summer, /\d\d:\d\d IST/);
        await date.fill("2026-12-21");
        assert.notEqual(await sunrise.innerText(), summer);
        fail = true;
        await page.getByText("Air Quality (AQI)", { exact: true }).locator("..").getByRole("button", { name: "Refresh" }).click();
        await visible(page, "Fixture AQI unavailable");
        await link(page, "CPCB Official AQI").waitFor();
      } finally {
        await page.unroute(pattern);
      }
    });
    await test("/goldverse", "Opened the jewellery bill calculator from its GoldVerse card. The local hub also exposed the buyer checklist.", async () => {
      await visible(page, "Spot red flags before you buy");
      const bill = page.locator('main a[href="/goldverse/calculators/jewellery-price-bill"]').first();
      await bill.click();
      await page.waitForURL("**/goldverse/calculators/jewellery-price-bill");
      await page.getByRole("heading", { level: 1, name: /jewellery/i }).waitFor();
    });
    await test("/huid-verification", "Checked the signed-out sign-in route and verified input normalization, provider-error feedback and retry with synthetic quota and HUID responses.", async () => {
      const quota = "**/api/goldverse/huid/quota";
      const verify = "**/api/goldverse/huid/verify";
      let loggedIn = false;
      let unavailable = true;
      await page.route(quota, (route) => route.fulfill({ json: { loggedIn, canVerify: loggedIn, remaining: 3, used: 0, limit: 3 } }));
      await page.route(verify, (route) => {
        assert.deepEqual(route.request().postDataJSON(), { huid: "QA1234" });
        return route.fulfill({
          status: unavailable ? 503 : 200,
          json: unavailable ? { ok: false, message: "Fixture provider unavailable" } : { ok: true, quota: { remaining: 2, used: 1, limit: 3 } },
        });
      });
      try {
        await page.reload({ waitUntil: "domcontentloaded" });
        const signIn = page.locator('main a[href*="/auth/sign-in?next="]').filter({ hasText: "Sign in to verify" });
        assert.equal(new URL(await signIn.getAttribute("href"), origin).searchParams.get("next"), "/huid-verification#huid-verify");
        loggedIn = true;
        await page.reload({ waitUntil: "domcontentloaded" });
        const input = page.getByPlaceholder("e.g. A1B2C3");
        const submit = button(page, "Verify HUID");
        await input.fill("qa");
        assert.ok(await submit.isDisabled());
        await input.fill("qa1234");
        await submit.click();
        await visible(page, "Fixture provider unavailable");
        unavailable = false;
        await submit.click();
        await visible(page, "Genuine BIS hallmark record");
      } finally {
        await page.unroute(quota);
        await page.unroute(verify);
      }
    });
    await test("/goldverse/calculators/jewellery-price-bill", "Verified the bill model total for a 10 g fixture, ₹100/g base and 0 making or stone charges.", async () => {
      await page.getByLabel("Gold Rate per Gram (₹/g)", { exact: true }).fill("100");
      await page.getByLabel("Net Gold Weight (Grams)", { exact: true }).fill("10");
      await page.getByLabel("Making Charge Value", { exact: true }).fill("0");
      await visible(page, "₹1,030");
    });
    await test("/goldverse/calculators/compare-jeweller-quotes", "Changed both synthetic quotes and verified that lowering the first rate selected the expected cheaper quote.", async () => {
      await page.getByLabel("Jeweller A name", { exact: true }).fill("Fixture Jeweller");
      const rates = page.getByLabel("Rate (₹/g)", { exact: true });
      await rates.nth(0).fill("100");
      await rates.nth(1).fill("200");
      await visible(page, /Fixture Jeweller saves .* on total bill/);
    });
    await test("/tools/silver-rate", "The weight calculator matched a synthetic price per gram and showed the indicative benchmark label.", async () => {
      const pattern = "**/api/goldverse/silver-price";
      await page.route(pattern, (route) => route.fulfill({ json: {
        perGram: 100, per10g: 1000, perKg: 100000, updatedAt: "2026-12-16", isIndicative: true,
      } }));
      try {
        await page.getByText("Silver rate today (India)", { exact: true }).locator("..").getByRole("button").click();
        await visible(page, /Indicative offline benchmark/);
        await page.getByLabel("Weight (grams)").fill("12.5");
        await visible(page, "₹1,250");
      } finally {
        await page.unroute(pattern);
      }
    });
    await test("/jobs/tools/typing-speed-test", "Completed the Hindi sample at 100% displayed accuracy and checked that local score history survived reload.", async () => {
      await button(page, "हिंदी (Unicode / Mangal)").click();
      const editor = page.getByLabel("Type passage here");
      const passage = await editor.locator("xpath=preceding-sibling::p").innerText();
      assert.match(passage, /\p{Script=Devanagari}/u);
      await editor.fill(passage);
      assert.ok(await editor.isDisabled());
      await visible(page, "100.0%");
      await page.reload({ waitUntil: "domcontentloaded" });
      await visible(page, /Recent typing tests/i);
      await visible(page, /HI · 60s · .*WPM · 100%/);
    });
    for (const [hub, target, heading] of [
      ["/languageverse", "/tools/english-hindi-translator", /translator/i],
      ["/businessverse", "/tools/business/marketplace-seller-payout", /payout/i],
      ["/documentverse", "/tools/docverse/compress-image-20kb", /20\s*KB/i],
      ["/examverse", "/tools/docverse/exam-documents", /exam/i],
      ["/salaryverse", "/tools/finance/salary-hike", /salary/i],
      ["/travelverse", "/tools/rto-finder", /RTO/i],
    ]) {
      await test(hub, `Opened the ${target} workflow using its hub card and verified the destination at mobile width.`, async () => {
        await page.locator(`main a[href="${target}"]`).first().click();
        await page.waitForURL(`**${target}`);
        await page.getByRole("heading", { level: 1, name: heading }).waitFor();
      });
    }
    await test("/dailyverse", "Moved the daily dashboard forward one date and back, checking both transitions.", async () => {
      const date = page.locator('main input[type="date"]').first();
      await date.waitFor();
      const start = await date.inputValue();
      assert.match(start, /^\d{4}-\d{2}-\d{2}$/);
      await button(page, "Next day").click();
      assert.notEqual(await date.inputValue(), start);
      await button(page, "Previous day").click();
      assert.equal(await date.inputValue(), start);
    });
    await test("/gameverse", "Opened brain teasers and verified a reveal/hide cycle on the first card at mobile width.", async () => {
      await button(page, "Brain Teasers").click();
      await visible(page, "Daily Brain Teasers");
      const reveal = button(page, "Reveal Answer");
      const initialCount = await reveal.count();
      assert.ok(initialCount > 0);
      await reveal.first().click();
      const hide = button(page, "Hide Answer").first();
      await hide.waitFor();
      assert.ok((await hide.locator("xpath=following-sibling::p").innerText()).trim().length > 0);
      await hide.click();
      assert.equal(await reveal.count(), initialCount);
    });
    await test("/yojanaverse", "Filtered the local scheme catalog, saved a known result and verified the saved filter after reload.", async () => {
      await page.getByLabel("Search Schemes").fill("Kisan");
      const bookmark = button(page, /^Save .*Kisan/i).first();
      await bookmark.click();
      await button(page, "Saved Schemes (1)").waitFor();
      await page.reload({ waitUntil: "domcontentloaded" });
      await button(page, "Saved Schemes (1)").click();
      await visible(page, "Showing 1 verified scheme(s)");
      assert.equal(await button(page, /^Save .*Kisan/i).count(), 1);
    });
    await test("/tools/seo/utm-builder", "Tagged URL retained existing params and used the new source, medium and campaign.", async () => {
      await page.getByPlaceholder("Base URL", { exact: true }).fill("https://example.test/tool?existing=1");
      await page.getByPlaceholder(/utm_source/).fill("Audit");
      await page.getByPlaceholder(/utm_campaign/).fill("Sample launch");
      const url = new URL(await page.locator("main code").first().innerText());
      assert.equal(url.searchParams.get("existing"), "1");
      assert.equal(url.searchParams.get("utm_source"), "audit");
      assert.equal(url.searchParams.get("utm_campaign"), "sample launch");
    });
    await test("/tools/seo/robots-sitemap-generator", "Generated a robots rule and parsed a valid sitemap containing an escaped URL.", async () => {
      const inputs = page.locator("main textarea");
      await inputs.first().fill("/test-area");
      await inputs.nth(1).fill("https://example.test/?a=1&b=2");
      const outputs = await page.locator("main pre").allTextContents();
      assert.match(outputs[0], /Disallow: \/test-area/);
      const parsed = await page.evaluate((xml) => new DOMParser().parseFromString(xml, "application/xml").querySelector("loc")?.textContent, outputs[1]);
      assert.equal(parsed, "https://example.test/?a=1&b=2");
    });
    await test("/tools/seo/schema-markup-generator", "Edited article JSON-LD and parsed its expected title and URL.", async () => {
      await page.getByPlaceholder("Title / Org Name", { exact: true }).fill("A fictional fixture");
      await page.getByPlaceholder("Canonical URL", { exact: true }).fill("https://example.test/fixture");
      const payload = JSON.parse((await page.locator("main pre").first().innerText()).split("\n").slice(1, -1).join("\n"));
      assert.equal(payload["@type"], "Article");
      assert.equal(payload.headline, "A fictional fixture");
      assert.equal(payload.url, "https://example.test/fixture");
    });
    await test("/tools/seo/content-seo-analyzer", "Detected headings and missing image alt text in synthetic HTML.", async () => {
      await page.locator("main textarea").first().fill('<h1>Sample heading</h1><h2>Second</h2><img src="fixture.png"><img src="another.png" alt="Description">');
      await visible(page, "H1: Sample heading");
      await visible(page, "H2: Second");
      await visible(page, "1 / 2");
    });
    await test("/jobs/tools/practice-quiz-interview", "Selected known incorrect and correct answers and verified feedback plus score recalculation.", async () => {
      await button(page, "Neither of the candidates were selected.").click();
      await visible(page, /^Incorrect\./);
      await button(page, "Neither of the candidates was selected.").click();
      await button(page, "Cautious and wise").click();
      await visible(page, "Current Score: 2 / 3");
    });
    await test("/tools/business/spreadsheet-csv-cleaner", "Trimmed and deduplicated two synthetic CSV rows and checked downloadable output.", async () => {
      await page.getByLabel("Primary CSV / Spreadsheet Data").fill("sku,name\nA, Sample \nA,Sample");
      const bytes = await download(page, button(page, "Download Cleaned CSV"));
      assert.equal(bytes.toString(), '"sku","name"\n"A","Sample"');
    });
    await test("/tools/business/digital-khata-ledger", "Recorded a synthetic ledger entry and verified it was retained on browser reload.", async () => {
      await page.getByPlaceholder("Customer name").fill("Fixture Customer");
      await page.getByPlaceholder("Amount ₹").fill("125");
      await page.getByPlaceholder("Bill / note (optional)").fill("Fixture memo");
      await button(page, "Save Entry").click();
      await visible(page, /Fixture Customer/);
      await page.reload({ waitUntil: "domcontentloaded" });
      await visible(page, /Fixture Customer/);
    });
    await test("/tools/business/email-signature-cheque", "Updated a synthetic payee and verified the formatted amount in digits and words.", async () => {
      await page.getByPlaceholder("Payee name").fill("Fixture Payee");
      await page.getByPlaceholder("Amount ₹").fill("123");
      await visible(page, "Fixture Payee");
      await visible(page, /one hundred.*three.*only/i);
    });
    await test("/tools/business/product-label-business-card", "Rendered and downloaded a valid branded product label PNG.", async () => {
      await page.getByLabel("Primary Title / Brand").fill("Fixture brand");
      const bytes = await download(page, button(page, "Download PNG"));
      checkFormat(bytes, "png");
      assert.ok(bytes.readUInt32BE(16) > 0 && bytes.readUInt32BE(20) > 0);
    });
    await test("/tools/business/salary-rent-receipt", "Updated a synthetic salary slip and verified the browser print integration.", async () => {
      await page.getByLabel("Employee Name", { exact: true }).fill("Fixture Employee");
      await visible(page, /Fixture Employee/);
      await page.evaluate(() => { window.print = () => { window.qaPrinted = true; }; });
      await button(page, "Print / Save as PDF").click();
      assert.ok(await page.evaluate(() => window.qaPrinted));
    });
    await test("/tools/lifestyle/wellness-trackers", "Recorded synthetic water intake, reloaded and read the entry in the exported JSON.", async () => {
      await button(page, "+250 ml (Glass)").click();
      await visible(page, "(250 ml today)");
      await page.reload({ waitUntil: "domcontentloaded" });
      await visible(page, "(250 ml today)");
      const data = JSON.parse((await download(page, button(page, "Export JSON"))).toString());
      assert.deepEqual(Object.values(data.waterMlByDay), [250]);
    });
    await test("/tools/business/sku-listing-helper", "Generated two predictable SKU variants and updated the title counter.", async () => {
      const parts = { "Brand code": "QA", Category: "Bag", "Color / Variant": "Blue", "Sizes (comma-sep)": "S,M" };
      for (const [field, value] of Object.entries(parts)) await page.getByPlaceholder(field, { exact: true }).fill(value);
      await visible(page, "QA-BAG-BLUE-S-01");
      await visible(page, "QA-BAG-BLUE-M-02");
      await page.getByPlaceholder("Paste your product listing title", { exact: true }).fill("Sample");
      await visible(page, /^6 chars/);
    });
    await test("/tools/business/hsn-sac-finder", "Matched the reference table by code and recovered from an unmatched filter. Rates and classifications require independent official validation.", async () => {
      const query = page.getByLabel("Search HSN or SAC code");
      await query.fill("998314");
      await visible(page, "998314");
      assert.equal(await page.getByText("998313", { exact: true }).count(), 0);
      await query.fill("fixture-empty");
      assert.equal(await page.getByText("998314", { exact: true }).count(), 0);
    });
    await test("/hi/tools/education/attendance-calculator", "Hindi inputs, validation, and CSV export agreed that 70 of 100 classes needs 20 consecutive classes to reach 75%.", async () => {
      const attended = page.getByLabel("उपस्थित कक्षाएँ", { exact: true });
      await page.getByLabel("अब तक हुई कुल कक्षाएँ", { exact: true }).fill("100");
      await attended.fill("70");
      await visible(page, "अगली 20 कक्षाओं में लगातार उपस्थित रहें");
      assert.match((await download(page, button(page, "CSV रिपोर्ट डाउनलोड करें"))).toString("utf8"), /"उपस्थित कक्षाएँ","70"/);
      await attended.fill("101");
      await visible(page, "उपस्थित कक्षाएँ कुल कक्षाओं से ज़्यादा नहीं हो सकतीं।");
    });
    await test("/tools/education/scientific-unit-calc", "Verified a 30-degree sine result and Celsius-to-Fahrenheit conversion.", async () => {
      await page.getByLabel("Math expression").fill("sin(30)");
      await visible(page, "= 0.5");
      await page.getByRole("main").getByRole("combobox").first().click();
      await page.getByRole("option", { name: /^Temperature/ }).click();
      await page.getByRole("main").getByRole("spinbutton").first().fill("100");
      await visible(page, /212\.00 °F/);
    });
    await test("/tools/lifestyle/clock-timer-timezone", "Started the stopwatch, observed elapsed time, paused and reset it on mobile.", async () => {
      const clock = page.getByRole("heading", { name: /^Stopwatch/ }).locator("..");
      await clock.getByRole("button", { name: "Start", exact: true }).click();
      await clock.getByText(/^00:00\.[1-9]$/).waitFor();
      await clock.getByRole("button", { name: "Pause", exact: true }).click();
      await clock.getByRole("button", { name: "Reset", exact: true }).click();
      await clock.getByText("00:00.0", { exact: true }).waitFor();
    });
    await test(`${docs}/exam-documents`, "The default exam preset persisted its checklist and exported a calendar event. Live notice and per-preset file limits require independent checks.", async () => {
      const checklist = page.getByText("Document Checklist (Saved Locally)", { exact: true }).locator("../..");
      const item = checklist.getByRole("checkbox").first();
      await item.check();
      const bytes = await download(page, button(page, "Add Calendar Reminder"));
      assert.match(bytes.toString(), /BEGIN:VCALENDAR[\s\S]+BEGIN:VEVENT[\s\S]+END:VEVENT[\s\S]+END:VCALENDAR/);
      await page.reload({ waitUntil: "domcontentloaded" });
      await item.waitFor();
      assert.ok(await item.isChecked());
    });
    await test("/tools/developer/encoding-hash-tools", "Round-tripped UTF-8 text with the Base64 encoder and decoder.", async () => {
      const input = page.locator("main textarea").first();
      const output = page.locator("main textarea[readonly]").first();
      const value = "QA हिंदी 🙂";
      await input.fill(value);
      await button(page, "Base64 Encode").click();
      const encoded = await output.inputValue();
      assert.equal(encoded, Buffer.from(value, "utf8").toString("base64"));
      await input.fill(encoded);
      await button(page, "Base64 Decode").click();
      assert.equal(await output.inputValue(), value);
    });
    await test("/tools/barcode-generator", "Generated CODE128 SVG for an edited ASCII SKU and parsed the text and bars from the download.", async () => {
      await page.getByPlaceholder("SKU / number / text").fill("AUDIT-001");
      const bytes = await download(page, button(page, "Download SVG"));
      assert.match(bytes.toString(), /<rect\b/);
      assert.match(bytes.toString(), />AUDIT-001<\//);
    });
    await test("/cyberverse", "Checked valid and invalid synthetic UPI formats in the local defensive checker.", async () => {
      await button(page, "Scam SMS, Job Offer & UPI Check").click();
      const input = page.getByPlaceholder("e.g. merchant@okaxis");
      await input.fill("invalid");
      await visible(page, "Invalid UPI Format");
      await input.fill("fixture@audit");
      await visible(page, "Valid UPI VPA Format");
    });
    await test("/tools/india/govt-services-guide", "Filtered the local STD reference by a known code and verified its expected city.", async () => {
      await page.getByPlaceholder(/Filter city, state or STD code/).fill("080");
      await visible(page, /Bengaluru|Bangalore/i);
    });
    await test("/tools/social/url-shortener-qr", "Submitted a synthetic URL, verified generated local short path and checked the API error state.", async () => {
      const path = "**/api/tools/shorten";
      let fail = false;
      await page.route(path, (route) => {
        assert.deepEqual(route.request().postDataJSON(), { url: "https://example.test/fixture" });
        return route.fulfill({
          status: fail ? 503 : 200, json: fail ? { error: "Fixture shortener unavailable" } : { shortPath: "/s/fixture" },
        });
      });
      try {
        await page.getByPlaceholder("https://example.com/your-long-page").fill("https://example.test/fixture");
        await button(page, "Shorten URL").click();
        await link(page, origin + "/s/fixture").waitFor();
        fail = true;
        await button(page, "Shorten URL").click();
        await visible(page, "Fixture shortener unavailable");
        assert.equal(await link(page, origin + "/s/fixture").count(), 0);
      } finally {
        await page.unroute(path);
      }
    });
    await test("/tools/social/whatsapp-tools", "Generated the correct encoded WhatsApp link with a synthetic phone value. The link was never opened.", async () => {
      await page.getByPlaceholder("9876543210").fill("0000000000");
      await page.locator("main textarea").first().fill("Fixture & नमस्ते");
      const action = page.locator('main a[href^="https://wa.me/"]').first();
      const url = new URL(await action.getAttribute("href"));
      assert.equal(url.pathname, "/910000000000");
      assert.equal(url.searchParams.get("text"), "Fixture & नमस्ते");
    });
    await test("/tools/social/creator-tools", "Edited creator name and topic and verified the generated bio and description.", async () => {
      await page.getByLabel("Creator / Brand Name", { exact: true }).fill("Fixture Creator");
      await page.getByLabel("Video / Post Topic", { exact: true }).fill("Sample topic");
      const generated = await page.locator("main").innerText();
      assert.match(generated, /Fixture Creator/);
      assert.match(generated, /Sample topic/i);
    });
    await test("/tools/developer/json-tools", "Formatted valid JSON, checked output, and verified that invalid JSON showed an error.", async () => {
      const input = page.getByLabel("Structured data input");
      await input.fill('{"fixture":true}');
      await button(page, "Format / Validate JSON").click();
      assert.equal(await page.getByLabel("Formatted output").inputValue(), '{\n  "fixture": true\n}');
      await input.fill('{"fixture":');
      await button(page, "Format / Validate JSON").click();
      await page.getByRole("alert").filter({ hasText: /JSON|Unexpected/i }).waitFor();
      assert.equal(await page.getByLabel("Formatted output").count(), 0);
    });
    await test("/tools/developer/design-css-tools", "Downloaded the 32×32 favicon and verified PNG signature and dimensions.", async () => {
      const bytes = await download(page, button(page, "Download 32×32 PNG"));
      checkFormat(bytes, "png");
      assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [32, 32]);
    });
    await test("/tools/developer/programming-tools", "Regex tester matched two expected numbers in a controlled input.", async () => {
      await page.getByPlaceholder("Regex pattern").fill("\\d+");
      await page.getByPlaceholder("Flags (gi)").fill("g");
      await page.locator("main textarea").first().fill("one 42 and two 7");
      await visible(page, "Matches (2): 42 · 7");
    });
    await test("/tools/education/school-document-maker", "Created and verified a downloadable PDF from a synthetic school template.", async () => {
      await page.getByLabel("School / Institution Name", { exact: true }).fill("Fixture School");
      const bytes = await download(page, button(page, "Download PDF"));
      assert.equal((await PDFDocument.load(bytes)).getPageCount(), 1);
    });
    await test("/tools/education/school-erp-enquiry", "Checked the consent gate, verified submitted fields with a synthetic endpoint and observed confirmation without creating a real lead.", async () => {
      const endpoint = "**/api/tools/business-enquiry";
      await page.route(endpoint, (route) => {
        assert.deepEqual(route.request().postDataJSON(), {
          kind: "school_erp", institution: "Fixture School", contactName: "QA Administrator", email: "qa@example.test",
          studentCount: "250-1000", consent: true,
        });
        return route.fulfill({ json: { ok: true } });
      });
      try {
        const submit = button(page, "Request institutional demo");
        assert.ok(await submit.isDisabled());
        await page.getByPlaceholder("School / Institution Name").fill("Fixture School");
        await page.getByPlaceholder("Administrator Name & Role").fill("QA Administrator");
        await page.getByPlaceholder("Official Work Email").fill("qa@example.test");
        await page.getByRole("checkbox", { name: /I explicitly consent/ }).check();
        await submit.click();
        await visible(page, "Thank you! Your administrator demo request has been recorded.");
      } finally {
        await page.unroute(endpoint);
      }
    });
    await test("/tools/education/study-exam-planner", "Created a timetable block and flipped a user-created flashcard. Reload persistence remains a separate check.", async () => {
      await page.getByPlaceholder("Subject / Topic").fill("Audit subject");
      await button(page, "Add block").click();
      await visible(page, /Audit subject/);
      await page.getByPlaceholder("Question / Prompt").fill("Audit question");
      await page.getByPlaceholder("Answer", { exact: true }).fill("Audit answer");
      await button(page, "Add card").click();
      await button(page, /Audit question/).click();
      await visible(page, "Audit answer");
    });
    await test("/tools/qr-generator", "An edited text value produced a different 280×280 PNG and clearing the input hid the download.", async () => {
      const field = page.getByLabel("Text / URL / UPI");
      const preview = page.getByAltText("Generated QR code");
      const initial = await preview.getAttribute("src");
      await field.fill("https://example.test/qa");
      await page.waitForFunction((src) => {
        const image = document.querySelector('[alt="Generated QR code"]');
        return image && image.getAttribute("src") !== src;
      }, initial);
      const bytes = await download(page, link(page, "Download PNG"));
      checkFormat(bytes, "png");
      assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [280, 280]);
      await field.clear();
      await preview.waitFor({ state: "hidden" });
    });
    await test("/tools/business/upi-qr-generator", "Rejected invalid VPA format and generated a PNG for a synthetic VPA and fixed amount without initiating payment.", async () => {
      const vpa = page.getByLabel("UPI ID (VPA)", { exact: true });
      await vpa.fill("invalid");
      await visible(page, "Enter a valid UPI ID format like name@bank.");
      await vpa.fill("fixture@nonbank");
      await page.getByLabel("Fixed Amount in ₹ (optional)").fill("42.50");
      await visible(page, "Amount: ₹42.50");
      const bytes = await download(page, link(page, "Download QR PNG"));
      checkFormat(bytes, "png");
      assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [320, 320]);
    });
    await test("/tools/text/letter-application-maker", "Entered subject and sender, then checked both values in the exported letter.", async () => {
      await page.getByLabel("Subject", { exact: true }).fill("Audit subject");
      await page.getByLabel("Your Name", { exact: true }).fill("QA author");
      const bytes = await download(page, button(page, "Download .TXT"));
      assert.match(bytes.toString(), /Audit subject/);
      assert.match(bytes.toString(), /QA author/);
    });
    await test("/tools/text/kruti-dev-unicode", "Converted a common legacy-encoded Hindi word and round-tripped it with the swap control.", async () => {
      await page.getByLabel("Kruti Dev Input").fill("Hkkjr");
      assert.equal(await page.getByLabel("Unicode Output").inputValue(), "भारत");
      await button(page, "Swap").click();
      assert.equal(await page.getByLabel("Kruti Dev Output").inputValue(), "Hkkjr");
    });
    await test("/tools/lifestyle/online-notepad", "Preserved a Hindi and emoji note after reload and downloaded the original text.", async () => {
      const note = "QA नोट ✨";
      await page.getByLabel("Notepad editor").fill(note);
      await page.waitForFunction((value) => Object.values(localStorage).some((entry) => entry.includes(value)), note);
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForFunction((value) => document.querySelector('[aria-label="Notepad editor"]')?.value === value, note);
      assert.match((await download(page, button(page, ".TXT"))).toString("utf8"), /QA नोट ✨/);
    });
    await test("/tools/lifestyle/daily-planner-todo", "Created and completed an item, then confirmed checked state after reload.", async () => {
      const task = "Audit follow-up task";
      await page.getByPlaceholder(/Add task, grocery item/).fill(task);
      await button(page, "Add").click();
      await page.getByRole("checkbox", { name: task }).check();
      await page.reload({ waitUntil: "domcontentloaded" });
      const restored = page.getByRole("checkbox", { name: task });
      await restored.waitFor();
      assert.ok(await restored.isChecked());
    });
    await test("/tools/lifestyle/smart-calculator", "Verified operator precedence and committed the result via keyboard Enter.", async () => {
      const input = page.getByRole("textbox", { name: "Calculator expression" });
      await input.fill("2+3*4");
      await visible(page, "= 14");
      await input.press("Enter");
      assert.equal(await input.inputValue(), "14");
    });
    await test("/tools/text/character-limits", "Counted a combined Hindi character and emoji, reported an overrun, then reset.", async () => {
      await page.getByLabel("Target length (optional)").fill("1");
      await page.getByLabel("Social post", { exact: true }).fill("कि🙂");
      await visible(page, "2 characters · 1 over target");
      await button(page, "Reset").click();
      await visible(page, "0 characters");
    });
    await test("/tools/media/video-thumbnail-extractor", "Recorded a synthetic 160×100 WebM, extracted a frame and verified its PNG size.", async () => {
      const data = await page.evaluate(async () => {
        const canvas = document.createElement("canvas");
        canvas.width = 160;
        canvas.height = 100;
        const context = canvas.getContext("2d");
        const stream = canvas.captureStream(15);
        const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
        const chunks = [];
        recorder.ondataavailable = (event) => chunks.push(event.data);
        const done = new Promise((resolve) => { recorder.onstop = resolve; });
        recorder.start();
        for (const color of ["orange", "red", "blue"]) {
          context.fillStyle = color;
          context.fillRect(0, 0, 160, 100);
          await new Promise((resolve) => setTimeout(resolve, 110));
        }
        recorder.stop();
        await done;
        stream.getTracks().forEach((track) => track.stop());
        return Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer()));
      });
      await file(page, { name: "fixture.webm", mimeType: "video/webm", buffer: Buffer.from(data) });
      await page.waitForFunction(() => document.querySelector("main video")?.readyState >= 2);
      const bytes = await download(page, button(page, "Capture Current Frame"), link(page, "Download Thumbnail PNG"));
      assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [160, 100]);
    });
    await test("/tools/text/voice-to-text", "A simulated Hindi browser speech result appeared in the editor and the stop control returned it to idle.", async () => {
      await page.evaluate(() => {
        window.SpeechRecognition = class {
          start() {
            queueMicrotask(() => {
              this.onstart?.();
              this.onresult({ resultIndex: 0, results: [{ 0: { transcript: "नमस्ते भारत" }, isFinal: true }] });
            });
          }
          stop() { this.onend?.(); }
          abort() { this.stop(); }
        };
      });
      await page.getByLabel("Spoken language").selectOption("hi-IN");
      await button(page, "Start dictation").click();
      await page.waitForFunction(() => document.querySelector("main textarea")?.value === "नमस्ते भारत");
      await button(page, "Stop microphone").click();
      await button(page, "Start dictation").waitFor();
    });
    await test("/tools/developer/security-diff-sandbox", "Compared two benign JSON inputs and checked that the changed property appeared in the diff.", async () => {
      const inputs = page.locator("main textarea");
      await inputs.nth(0).fill('{"fixture":1}');
      await inputs.nth(1).fill('{"fixture":2}');
      await button(page, "Compare JSON").click();
      const diff = await page.locator("main pre").first().innerText();
      assert.match(diff, /fixture/);
      assert.match(diff, /1/);
      assert.match(diff, /2/);
    });
    await test("/tools/media/subtitle-converter", "Downloaded SRT as WEBVTT with the cue text and millisecond timestamps preserved.", async () => {
      await page.getByLabel("Source Subtitles").fill("1\n00:00:01,250 --> 00:00:02,500\nAudit cue");
      const bytes = await download(page, button(page, "Download .vtt"));
      assert.match(bytes.toString(), /^WEBVTT\s+1\s+00:00:01\.250 --> 00:00:02\.500\s+Audit cue/);
    });
    await test(`${docs}/text-to-pdf`, "Blank body was rejected and plain text exported as a valid one-page A4 PDF.", async () => {
      await button(page, "Create PDF").click();
      await visible(page, "Enter some text to convert into PDF.");
      await page.getByPlaceholder("Paste or type your document text…").fill("A sample line from the audit.");
      const bytes = await download(page, button(page, "Create PDF"), link(page, /^Download PDF/));
      const pdf = await PDFDocument.load(bytes);
      assert.equal(pdf.getPageCount(), 1);
      assert.equal(pdf.getPage(0).getWidth(), 595.28);
    });
    await test(`${docs}/pdf-metadata-size`, "Added a title locally and verified all three original pages and dimensions after export.", async () => {
      await file(page, source);
      await page.getByLabel("Title", { exact: true }).fill("Audit metadata");
      const bytes = await download(page, button(page, "Export Updated PDF"), link(page, /^Download \(/));
      const pdf = await PDFDocument.load(bytes);
      assert.equal(pdf.getTitle(), "Audit metadata");
      assert.deepEqual(pdf.getPages().map((p) => p.getWidth()), [200, 300, 400]);
    });
    await test(`${docs}/pdf-text-extract`, "The real local API extracted selectable text from a synthetic PDF and the download contained that text.", async () => {
      await file(page, await selectablePdf("selectable.pdf", "Audit selectable text"));
      await button(page, "Extract text").click();
      await page.getByLabel("Extracted PDF text").waitFor();
      const bytes = await download(page, link(page, "Download .txt"));
      assert.match(bytes.toString(), /Audit selectable text/);
    });
    await test(`${docs}/pdf-preview`, "Opened a local preview and verified that the downloaded copy preserved the uploaded bytes.", async () => {
      await file(page, source);
      await page.getByRole("img", { name: "PDF page 1", exact: true }).waitFor({ timeout: 30_000 });
      await button(page, "Next page").click();
      await page.getByRole("img", { name: "PDF page 2", exact: true }).waitFor({ timeout: 30_000 });
      assert.deepEqual(await download(page, link(page, "Download Copy")), source.buffer);
    });
    await test(`${docs}/pdf-form-filler`, "Edited a named AcroForm text field and checkbox, then reopened the downloaded PDF to check both values.", async () => {
      const pdf = await PDFDocument.create();
      const firstPage = pdf.addPage();
      const form = pdf.getForm();
      form.createTextField("Fixture name").addToPage(firstPage);
      form.createCheckBox("Fixture agreed").addToPage(firstPage, { x: 50, y: 25 });
      await file(page, { name: "form.pdf", mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()) });
      await page.getByLabel("Fixture name", { exact: true }).fill("ContentVerse audit");
      await page.getByRole("checkbox", { name: "Fixture agreed", exact: true }).check();
      const bytes = await download(page, button(page, "Save Filled PDF"), link(page, "Download Filled PDF"));
      const filled = (await PDFDocument.load(bytes)).getForm();
      assert.equal(filled.getTextField("Fixture name").getText(), "ContentVerse audit");
      assert.ok(filled.getCheckBox("Fixture agreed").isChecked());
    });
    await test(`${docs}/compare-pdfs`, "Compared two selectable PDFs using the real local API and verified the removed and added lines.", async () => {
      await file(page, await selectablePdf("before.pdf", "Before fixture"), 0);
      await file(page, await selectablePdf("after.pdf", "After fixture"), 1);
      await button(page, "Compare Two PDFs").click();
      await visible(page, "- Before fixture");
      await visible(page, "+ After fixture");
    });
    await test(`${docs}/crop-image`, "Cropped a 420×540 upload to a square and verified the downloaded image dimensions.", async () => {
      await file(page, images.png);
      await page.getByRole("combobox", { name: "Aspect ratio" }).click();
      await page.getByRole("option", { name: /1:1/ }).click();
      const bytes = await download(page, button(page, /Crop image/i), link(page, "Download cropped image"));
      const { width, height } = await decodedImage(page, bytes, "image/jpeg");
      assert.equal(width, height);
      assert.ok(width > 0 && width <= 420);
    });
    await test(`${docs}/scan-to-pdf`, "Two synthetic scans produced a two-page PDF that could be reopened.", async () => {
      await file(page, [images.jpg, images.png]);
      const bytes = await download(page, button(page, "Create scanned PDF"), link(page, "Download PDF"));
      assert.equal((await PDFDocument.load(bytes)).getPageCount(), 2);
    });
    await test(`${docs}/remove-background`, "Removed a solid edge background while retaining the opaque foreground in the exported PNG.", async () => {
      await file(page, images.png);
      await button(page, "Solid color").click();
      const bytes = await download(page, button(page, "Remove / change background"), link(page, "Download image"));
      assert.equal((await decodedImage(page, bytes, "image/png", [10, 10])).pixel[3], 0);
      assert.equal((await decodedImage(page, bytes, "image/png", [100, 150])).pixel[3], 255);
    });
    await test(`${docs}/image-color-palette`, "Uploaded a synthetic image and sampled its known foreground HEX value.", async () => {
      await file(page, images.png);
      await visible(page, "Extracted Palette (click to copy)");
      const canvas = page.locator("main canvas").first();
      const box = await canvas.boundingBox();
      assert.ok(box);
      await canvas.click({ position: { x: box.width * 0.35, y: box.height * 0.35 } });
      await visible(page, "#006688");
    });
    await test(`${docs}/bulk-image-resizer`, "Resized two files to 200×100 and verified real ZIP signatures and each separate output image.", async () => {
      await page.getByLabel("Width", { exact: true }).fill("200");
      await page.getByLabel("Height", { exact: true }).fill("100");
      await file(page, [images.jpg, images.png]);
      await button(page, "Create preview").click();
      const zip = await download(page, link(page, "Download all (2) as ZIP"));
      assert.equal(zip.readUInt32BE(0), 0x504b0304);
      assert.equal(zip.readUInt16LE(zip.length - 12), 2);
      for (const image of await page.getByRole("link", { name: "Download image", exact: true }).all()) {
        const bytes = await download(page, image);
        const { width, height } = await decodedImage(page, bytes, "image/jpeg");
        assert.deepEqual([width, height], [200, 100]);
      }
    });
    await test(`${docs}/stamp-size-photo`, "Generated a stamp-size JPEG using the default centimetre size and DPI.", async () => {
      await file(page, images.png);
      const bytes = await download(page, button(page, "Create preview"), link(page, "Download image"));
      const { width, height } = await decodedImage(page, bytes, "image/jpeg");
      assert.deepEqual([width, height], [236, 295]);
    });
    for (const [slug, width, height] of [["handwritten-declaration-resizer", 800, 400], ["thumb-impression-resizer", 240, 240]]) {
      await test(`${docs}/${slug}`, "Rendered the preset-size preview and blocked the download of an intentionally undersized synthetic image.", async () => {
        await file(page, images.png);
        await button(page, "Create preview").click();
        await page.getByRole("region", { name: "Results", exact: true }).waitFor();
        await visible(page, new RegExp(`${width} × ${height}`));
        assert.equal(await link(page, "Download image").count(), 0);
      });
    }
    for (const [slug, mime] of [["grayscale-dpi-aspect", "image/jpeg"], ["pixelate-image", "image/jpeg"]]) {
      await test(`${docs}/${slug}`, "Verified downloadable JPEG dimensions and checked the expected image effect on a synthetic color fixture.", async () => {
        await file(page, images.png);
        const bytes = await download(page, link(page, "Download"));
        const image = await decodedImage(page, bytes, mime, [100, 150]);
        assert.deepEqual([image.width, image.height], [420, 540]);
        if (slug === "grayscale-dpi-aspect") {
          assert.equal(image.pixel[0], image.pixel[1]);
          assert.equal(image.pixel[1], image.pixel[2]);
        } else {
          assert.ok(image.pixel[2] > image.pixel[0]);
        }
      });
    }
    await test(`${docs}/signature-cropper`, "Selected a wider 2:1 crop and verified the exported signature image ratio and JPEG signature.", async () => {
      await file(page, images.png);
      await page.getByRole("combobox", { name: "Aspect ratio" }).click();
      await page.getByRole("option", { name: /2:1/ }).click();
      const bytes = await download(page, button(page, "Crop image"), link(page, "Download cropped image"));
      checkFormat(bytes, "jpg");
      const { width, height } = await decodedImage(page, bytes, "image/jpeg");
      assert.equal(width, height * 2);
    });
    await test(`${docs}/image-collage`, "Exported two uploaded files as one JPEG and verified a combined image wider than a single source.", async () => {
      await file(page, [images.jpg, images.png]);
      const bytes = await download(page, button(page, "Create collage"), link(page, "Download collage"));
      checkFormat(bytes, "jpg");
      const { width, height } = await decodedImage(page, bytes, "image/jpeg");
      assert.ok(width > height);
    });
    await test(`${docs}/image-exif-metadata`, "Downloaded a re-encoded clean copy whose dimensions matched the original upload.", async () => {
      await file(page, images.jpg);
      const bytes = await download(page, link(page, "Download Clean Image"));
      assert.notDeepEqual(bytes, images.jpg.buffer);
      const { width, height } = await decodedImage(page, bytes, "image/jpeg");
      assert.deepEqual([width, height], [420, 540]);
    });
    await test(`${docs}/signature-background-cleaner`, "Downloaded a cleaned synthetic image and checked its original dimensions.", async () => {
      await file(page, images.png);
      const bytes = await download(page, button(page, "Clean Signature Background"), link(page, /^Download \(/));
      const { width, height } = await decodedImage(page, bytes, "image/png");
      assert.deepEqual([width, height], [420, 540]);
    });
    await test(`${docs}/id-card-print-layout`, "A synthetic image produced one valid print-sheet PDF page.", async () => {
      await file(page, images.jpg);
      const bytes = await download(page, button(page, "Create Print-Ready PDF"), link(page, /^Download PDF/));
      assert.equal((await PDFDocument.load(bytes)).getPageCount(), 1);
    });
    for (const [slug, selector, action, output] of [
      ["redact-image", 'img[alt="Source preview for redaction"]', "Permanently redact image", /^Download redacted PNG/i],
      ["aadhaar-masking", "main canvas", "Permanently Mask & Flatten PNG", /^Download Masked PNG/],
    ]) {
      await test(`${docs}/${slug}`, "Drew a mask over a synthetic image. The output PNG had opaque black pixels inside the mask and retained the source color outside.", async () => {
        await file(page, images.png);
        const image = page.locator(selector).first();
        await image.scrollIntoViewIfNeeded();
        const box = await image.boundingBox();
        assert.ok(box && box.width > 50 && box.height > 50);
        await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.7, { steps: 5 });
        await page.mouse.up();
        const bytes = await download(page, button(page, action), link(page, output));
        const mask = slug === "aadhaar-masking" ? [9, 9, 11, 255] : [0, 0, 0, 255];
        assert.deepEqual((await decodedImage(page, bytes, "image/png", [200, 250])).pixel, mask);
        assert.deepEqual((await decodedImage(page, bytes, "image/png", [10, 10])).pixel, [255, 102, 0, 255]);
        if (slug === "aadhaar-masking") {
          await button(page, "Clear Masks").click();
          assert.equal(await link(page, output).count(), 0);
        }
      });
    }
    await test("/tools/seo/meta-serp-preview", "Generated HTML preserved quotes, angle brackets and ampersands in titles, descriptions and canonical URLs.", async () => {
      const title = 'Audit "title" <example>';
      const description = 'A "quoted" description & example';
      const url = "https://example.test/tool?one=1&two=2";
      await page.getByLabel(/^SEO Title/).fill(title);
      await page.getByLabel(/^Meta Description/).fill(description);
      await page.getByPlaceholder("Canonical URL (EN)").fill(url);
      await page.getByPlaceholder("Alternate URL (HI)").fill("https://example.test/hi/tool");
      await visible(page, title);
      const output = await page.locator("main pre").innerText();
      const parsed = await page.evaluate((html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        return {
          title: doc.title,
          description: doc.querySelector('meta[name="description"]')?.getAttribute("content"),
          canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
          alternate: doc.querySelector('link[hreflang="hi"]')?.getAttribute("href"),
        };
      }, output);
      assert.deepEqual(parsed, { title, description, canonical: url, alternate: "https://example.test/hi/tool" });
    });
    await test("/tools/text/placeholder-text", "Generated exactly two paragraphs from the selected count.", async () => {
      await page.getByLabel("Paragraphs", { exact: true }).fill("2");
      await button(page, "Generate text").click();
      assert.equal((await page.getByRole("textbox", { name: "Result", exact: true }).inputValue()).split("\n\n").length, 2);
    });
    await test("/tools/text/password-generator", "Generated two distinct 24-character passwords and checked the selected default character classes.", async () => {
      await page.getByLabel("Length", { exact: true }).fill("24");
      await button(page, "Generate password").click();
      const output = page.getByRole("textbox", { name: "Result", exact: true });
      const first = await output.inputValue();
      assert.equal(first.length, 24);
      for (const expected of [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9]/]) assert.match(first, expected);
      await button(page, "Generate password").click();
      assert.notEqual(await output.inputValue(), first);
    });
  } finally {
    await browser.close();
  }
  console.log(JSON.stringify(evidence, null, 2));
  if (Object.values(evidence).some((entry) => entry.status.includes("review"))) process.exitCode = 1;
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
