const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

// Independent equivalences from NIST SP 811 Appendix B, the international foot
// definition, and the IEC distinction between decimal and binary storage units.
// https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors
// https://physics.nist.gov/cuu/Units/binary.html
const fixtures = [
  ["mm-to-inches-cross", 25.4, 1],
  ["cm-to-inches-cross", 2.54, 1],
  ["cm-to-feet-cross", 30.48, 1],
  ["meters-to-feet-cross", 0.3048, 1],
  ["meters-to-yards-cross", 0.9144, 1],
  ["km-to-miles-cross", 1.609344, 1],
  ["km-to-nautical-miles-cross", 1.852, 1],
  ["sq-mm-to-sq-inch-cross", 645.16, 1],
  ["sq-cm-to-sq-inch-cross", 6.4516, 1],
  ["sq-meter-to-sq-foot-cross", 0.09290304, 1],
  ["sq-meter-to-sq-yard-cross", 0.83612736, 1],
  ["sq-km-to-acres-cross", 0.0040468564224, 1],
  ["sq-miles-to-sq-km-cross", 1, 2.589988110336],
  ["ml-to-us-fl-oz-cross", 29.5735295625, 1],
  ["ml-to-us-tbsp-cross", 14.78676478125, 1],
  ["ml-to-us-cup-cross", 236.5882365, 1],
  ["liter-to-us-gallon-cross", 3.785411784, 1],
  ["liter-to-us-quart-cross", 0.946352946, 1],
  ["liter-to-us-pint-cross", 0.473176473, 1],
  ["liter-to-uk-gallon-cross", 4.54609, 1],
  ["cubic-meter-to-cubic-foot-cross", 0.028316846592, 1],
  ["cubic-meter-to-cubic-yard-cross", 0.764554857984, 1],
  ["mg-to-grains-cross", 64.79891, 1],
  ["grams-to-pounds-cross", 453.59237, 1],
  ["kg-to-ounces-cross", 0.028349523125, 1],
  ["kg-to-stone-cross", 6.35029318, 1],
  ["kg-to-us-short-ton-cross", 907.18474, 1],
  ["pascal-to-bar-cross", 100000, 1],
  ["pascal-to-atm-cross", 101325, 1],
  ["kpa-to-bar-cross", 100, 1],
  ["joule-to-wh-cross", 3600, 1],
  ["lpm-to-m3-hr-cross", 1000, 60],
  ["g-cm3-to-kg-m3-cross", 1, 1000],
  ["mb-to-mib-cross", 1.048576, 1],
  ["gb-to-gib-cross", 1.073741824, 1],
  ["tb-to-tib-cross", 1.099511627776, 1],
  ["rad-to-degrees-cross", Math.PI, 180],
  ["gradian-to-degrees-cross", 100, 90],
  ["calorie-th-to-joule-exact", 10, 41.84],
  ["erg-to-joule-cgs", 10, 1],
  ["electronvolt-kev-to-joule", 1, 0.1602176634],
  ["foot-pound-energy-to-joule", 1, 1.355817948],
  ["megawatt-hour-to-gigajoule", 1, 3.6],
  ["ton-of-tnt-to-gigajoule", 1, 4.184],
  ["ton-refrigeration-to-btu-hr", 1, 12000],
  ["torr-to-pascal-vacuum", 760, 101325],
  ["dyne-to-newton-force", 1, 10],
  ["kilogram-force-to-newton", 1, 9.80665],
  ["liter-sec-to-m3-hr-flow", 10, 36],
  ["uk-gpm-to-lpm-flow", 1, 4.54609],
  ["stokes-to-mm2-sec-visc", 10, 10],
  ["poise-to-pa-s-visc", 10, 1],
  ["henry-to-millihenry", 1, 1000],
  ["farad-to-microfarad", 1, 1000],
  ["ohm-cm-to-ohm-m-resistivity", 100, 1],
  ["mho-to-siemens-conductance", 1, 1],
  ["gbps-to-gbytes-sec", 8, 1],
  ["tbps-to-gb-sec", 1, 125],
  ["kib-to-kb-decimal", 1, 1.024],
  ["bits-to-bytes-unit", 1, 8],
  ["nibble-to-bits-unit", 2, 8],
  ["arcminute-to-degree", 60, 1],
  ["revolution-to-radian", 1, 2 * Math.PI],
  ["mph-to-meters-sec", 1, 0.44704],
  ["rpm-to-hz-frequency", 60, 1],
  ["ghz-to-mhz-frequency", 1, 1000],
  ["wavelength-hz-to-khz", 1, 1000],
  ["surface-tension-mnm-to-dyne", 1, 1],
];

const origin = new URL(process.env.QA_ORIGIN || "http://127.0.0.1:3087").origin;
assert.match(origin, /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/);
const selected = process.argv[2] ? new RegExp(process.argv[2]) : null;
const cases = fixtures.filter(([slug]) => !selected || selected.test(slug));
assert.ok(cases.length, "No fixtures match the filter");

async function run() {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "en-US" });
    await context.addInitScript(() => localStorage.setItem("cv.cookie.consent.v1", "essential"));
    await context.route((url) => ["http:", "https:"].includes(url.protocol) && url.origin !== origin, (route) => route.abort());
    const page = await context.newPage();
    const input = page.getByRole("spinbutton", { name: "Input Value", exact: true });
    const result = page.locator("main .tool-comparison-result").getByText(/^Result \(/);
    const display = result.locator("xpath=following-sibling::p");

    async function assertValue(expected) {
      await display.waitFor();
      const tolerance = Math.max(0.0005, Math.abs(expected) * 0.00015);
      // Read the displayed value as a user would, including grouped numbers.
      const text = await display.innerText();
      const number = Number(text.replaceAll(",", "").match(/^-?\d+(?:\.\d+)?/)?.[0]);
      assert.ok(Number.isFinite(number) && Math.abs(number - expected) <= tolerance, `Expected ${expected} ± ${tolerance}, saw ${text}`);
      return number;
    }

    const evidence = {};
    for (const [slug, from, to] of cases) {
      const path = `/tools/lifestyle/${slug}`;
      try {
        const response = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
        assert.equal(response.status(), 200);
        await input.fill(String(from));
        const forward = await assertValue(to);
        await page.getByRole("combobox", { name: "Conversion Direction", exact: true }).click();
        await page.getByRole("option").nth(1).click();
        await input.fill(String(to));
        const reverse = await assertValue(from);
        await input.fill("0");
        const zero = await assertValue(0);
        evidence[path] = { status: "Browser fixture passed", detail: `Forward ${from} → ${forward}, reverse ${to} → ${reverse}, zero → ${zero}. Independent expected values: ${to} and ${from}.` };
        console.error("PASS", path);
      } catch (error) {
        evidence[path] = { status: "Browser fixture needs review", detail: String(error).split("\n")[0] };
        console.error("REVIEW", path, evidence[path].detail);
        process.exitCode = 1;
      }
    }
    console.log(JSON.stringify(evidence, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
