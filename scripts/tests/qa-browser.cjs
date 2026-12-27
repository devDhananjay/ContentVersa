const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");
const playwright = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const origin = new URL(process.env.QA_ORIGIN || "http://127.0.0.1:3087").origin;
assert.match(origin, /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/);
const output = process.env.QA_BROWSER_OUTPUT || "/tmp/contentverse-browser-evidence";
mkdirSync(output, { recursive: true });
const modes = process.argv.includes("--baseline") ? ["chromium"] : ["chromium", "firefox", "webkit"];
const widths = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920];

async function run(browserName) {
  const browser = await playwright[browserName].launch();
  try {
    const context = await browser.newContext({
      timezoneId: "America/New_York", reducedMotion: "reduce", colorScheme: "light", serviceWorkers: "block",
    });
    await context.route((url) => url.origin !== origin && ["http:", "https:"].includes(url.protocol), (route) => route.abort());
    await context.addInitScript(() => localStorage.setItem("cv.cookie.consent.v1", "essential"));
    const page = await context.newPage();
    const pageErrors = [];
    const localFailures = [];
    page.on("pageerror", (error) => pageErrors.push({ path: new URL(page.url()).pathname, message: error.message }));
    page.on("response", (response) => {
      if (response.url().startsWith(origin) && response.status() >= 500) {
        localFailures.push({ path: new URL(response.url()).pathname, status: response.status() });
      }
    });

    async function open(path) {
      const response = await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 30_000 });
      assert.equal(response.status(), 200);
      await page.locator("main h1").first().waitFor();
    }

    if (browserName === "chromium") {
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await open("/");
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: join(output, `home-${width}.png`), animations: "disabled" });
      }
    }
    if (process.argv.includes("--baseline")) return;

    await open("/tools/age-calculator");
    await page.waitForFunction(() => {
      const input = document.getElementById("dob");
      return input && Object.keys(input).some((key) => key.startsWith("__react"));
    });
    await page.getByLabel("Date of birth").fill("2023-01-31");
    await page.getByLabel("As of").fill("2023-03-01");
    await page.getByText("0 years, 1 months, 1 days", { exact: true }).waitFor();
    await page.getByLabel("As of").fill("2022-01-31");
    await page.getByText("Enter a valid date of birth on or before the as-of date.").waitFor();
    await page.getByLabel("Date of birth").fill("2024-03-10");
    await page.getByLabel("As of").fill("2024-03-11");
    await page.getByText("0 years, 0 months, 1 days", { exact: true }).waitFor();
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Overflow at ${width}`);
    }
    await open("/about");
    await page.waitForLoadState("networkidle");
    await page.goBack({ waitUntil: "load" });
    await page.waitForURL("**/tools/age-calculator");
    await page.waitForLoadState("networkidle");
    await page.goForward({ waitUntil: "load" });
    await page.waitForURL("**/about");
    assert.deepEqual(pageErrors, []);
    console.log(JSON.stringify({ browser: browserName, checks: "calendar fixtures, history, responsive overflow", widths, pageErrors, localFailures }));
  } finally {
    await browser.close();
  }
}

(async () => {
  for (const name of modes) {
    try {
      await run(name);
    } catch (error) {
      console.error(name, error);
      process.exitCode = 1;
    }
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
