/** Run against a local Next server with PLAYWRIGHT_MODULE set to an installed Playwright module. */
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const origin = new URL(process.argv[2] || "http://127.0.0.1:3088").origin;
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(new URL(origin).hostname), "Run browser checks against a local preview");
const events = ({ reply, language = "en-IN", source = "gemini", links = [] }) => [
  JSON.stringify({ type: "delta", text: reply.slice(0, 6) }),
  JSON.stringify({ type: "delta", text: reply.slice(6) }),
  JSON.stringify({ type: "done", result: { reply, language, source, links } }),
].join("\n") + "\n";

async function setUpPage(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 880 }, serviceWorkers: "block" });
  await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("cv.cookie.consent.v1", "essential");
    window.spoken = [];
    window.captureMode = "result";
    window.captureStarts = 0;
    const native = window.Audio;
    window.Audio = class extends native {
      constructor(source) {
        super(source);
        if (source?.endsWith("/versie-greeting.mp3")) window.hindiGreeting = this;
      }
    };
    window.speechSynthesis.getVoices = () => [];
    window.speechSynthesis.speak = utterance => {
      window.spoken.push([utterance.lang, utterance.text]);
      utterance.onstart?.();
      setTimeout(() => utterance.onend?.(), 350);
    };
    window.SpeechRecognition = class {
      start() {
        window.captureStarts++;
        setTimeout(() => {
          if (window.captureMode === "denied") this.onerror?.({ error: "not-allowed" });
          else if (window.captureMode === "result") this.onresult?.({ results: [Object.assign([{ transcript: "A spoken question" }], { isFinal: true })] });
          this.onend?.();
        }, 40);
      }
      stop() {}
    };
  });
  const response = await page.goto(origin + "/", { waitUntil: "commit", timeout: 75_000 });
  assert.equal(response.status(), 200);
  const launch = page.getByRole("button", { name: "Ask Versie AI", exact: true }).filter({ has: page.locator("svg.lucide-sparkles") });
  await launch.click({ timeout: 40_000 });
  const panel = page.getByRole("dialog");
  await panel.getByRole("textbox", { name: "Message" }).waitFor();
  assert.equal(await panel.getByRole("button", { name: "EN", exact: true }).getAttribute("aria-pressed"), "true");
  await page.waitForFunction(() => window.spoken.some(([lang, text]) => lang === "en-IN" && text.includes("What can I help you with today?")));
  if (width >= 768) {
    const rem = await page.evaluate(() => Number.parseFloat(getComputedStyle(document.documentElement).fontSize));
    assert.ok(Math.abs((await panel.boundingBox()).width - 32 * rem) <= 2);
  }
  return { page, panel };
}

async function send(panel, text) {
  await panel.getByRole("textbox", { name: "Message" }).fill(text);
  await panel.getByRole("button", { name: "Send", exact: true }).click();
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined,
    args: ["--disable-webgl"],
  });
  try {
    // HTTP contract uses the real local server. Model speech and timing use browser fixtures.
    const api = await browser.newPage();
    const headers = { "Content-Type": "application/json" };
    const post = data => api.request.post(origin + "/api/help/chat", { headers, data });
    const legacy = await post({ welcome: true });
    assert.equal(legacy.status(), 200);
    assert.equal((await legacy.json()).ok, true);
    assert.equal((await post({ version: 2, message: "" })).status(), 400);
    const real = await post({ versie: 2, message: "EMI for 5 lakh at 8% for 5 years", language: "en" });
    assert.equal(real.status(), 200);
    assert.match(real.headers()["content-type"], /ndjson/);
    const result = (await real.text()).trim().split("\n").map(JSON.parse).at(-1);
    assert.equal(result.type, "done");
    assert.equal(result.result.source, "tool");
    assert.match(result.result.reply, /10,138\.20/);
    const linkedTool = await api.request.head(origin + result.result.links[0].href, { timeout: 45_000 });
    assert.equal(linkedTool.status(), 200);
    assert.equal((await post({ versie: 2, message: "Review file", attachment: { name: "bad.exe", text: "test" } })).status(), 400);
    const burstHeaders = { ...headers, "X-Forwarded-For": "192.0.2.104" };
    const workload = await Promise.all(Array.from({ length: 16 }, () => api.request.post(origin + "/api/help/chat", {
      headers: burstHeaders, data: { versie: 2, message: "current time" },
    })));
    assert.equal(workload.filter(response => response.status() === 200).length, 15);
    const limited = workload.find(response => response.status() === 429);
    assert.ok(Number(limited?.headers()["retry-after"]) > 0);
    await api.close();

    const { page, panel } = await setUpPage(browser, 1280);
    assert.equal(await page.evaluate(() => window.captureStarts), 0);
    const sent = [];
    let failing = false;
    let slow = false;
    let mockedNumber = 0;
    await page.route("**/api/help/chat", async route => {
      const data = route.request().postDataJSON();
      sent.push(data);
      assert.equal(data.versie, 2);
      assert.equal(data.voice, false);
      if (slow) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        await route.fulfill({ status: 200, contentType: "application/x-ndjson", body: events({ reply: "Late reply should not be shown" }) }).catch(() => {});
        return;
      }
      if (failing) return route.fulfill({ status: 200, contentType: "application/x-ndjson", body: '{"type":"delta","text":"incomplete"}\n' });
      const language = data.language === "hi" ? "hi-IN" : "en-IN";
      const reply = language === "hi-IN" ? "यह एक सुरक्षित हिंदी जवाब है।" :
        `Response ${++mockedNumber} with **bold** text.` + "\n\n<img src=x> [unverified](https://example.com)\n\n```js\nsecretCode()\n```";
      return route.fulfill({ status: 200, contentType: "application/x-ndjson", body: events({
        reply, language, links: [{ label: "Verified calculator", href: "/tools/emi-calculator" }, { label: "Blocked", href: "//example.com" }]
      }) });
    });

    await panel.getByRole("button", { name: "HI", exact: true }).click();
    await panel.getByRole("button", { name: "Read aloud", exact: true }).first().click();
    await page.waitForFunction(() => window.hindiGreeting?.currentTime > 0.05);
    await send(panel, "Answer this in Hindi");
    await panel.getByText("यह एक सुरक्षित हिंदी जवाब है।").waitFor();
    await page.waitForFunction(() => window.spoken.some(([lang, text]) => lang === "hi-IN" && text.includes("सुरक्षित")));
    assert.equal(await panel.getByRole("link", { name: "Blocked" }).count(), 0);
    assert.equal(await panel.getByRole("link", { name: "Verified calculator" }).count(), 1);

    await panel.getByRole("button", { name: "EN", exact: true }).click();
    await send(panel, "Explain with code");
    await panel.locator("strong").filter({ hasText: "bold" }).waitFor();
    assert.equal(await panel.locator("a[href='https://example.com']").count(), 0);
    assert.equal(await panel.locator("img").count(), 0);
    await page.waitForFunction(() => window.spoken.some(([lang, text]) => lang === "en-IN" && text.includes("bold")));
    assert.equal(await page.evaluate(() => window.spoken.some(([, text]) => /secretCode|https:\/\//.test(text))), false);

    await panel.getByRole("button", { name: "Regenerate response" }).click();
    await panel.getByText(/Response 2 with/).waitFor();
    assert.equal(await panel.getByText("Explain with code", { exact: true }).count(), 1);
    await panel.getByRole("button", { name: "New chat" }).click();
    assert.equal(await panel.getByText("Explain with code", { exact: true }).count(), 0);

    failing = true;
    await send(panel, "Handle interruption");
    await panel.getByRole("alert").getByText(/finish this reply/).waitFor();
    assert.equal(await panel.getByText("incomplete", { exact: true }).count(), 0);
    failing = false;
    slow = true;
    await send(panel, "Allow cancellation");
    await panel.getByRole("button", { name: "Stop generating" }).click();
    assert.equal(await panel.getByRole("button", { name: "Stop generating" }).count(), 0);
    slow = false;

    await page.evaluate(() => { window.captureMode = "denied"; });
    await panel.getByRole("button", { name: "Talk to Versie" }).click();
    await page.getByRole("region", { name: /Notifications/ }).getByText(/Microphone permission blocked/).waitFor();
    await page.evaluate(() => { window.captureMode = "result"; });
    await panel.getByRole("button", { name: "Talk to Versie" }).click();
    await panel.getByText("A spoken question", { exact: true }).waitFor();
    await panel.getByRole("button", { name: "Regenerate response" }).waitFor();
    assert.equal(sent.at(-1).dictated, true);

    await panel.getByLabel("Attach file").setInputFiles({ name: "sample.csv", mimeType: "text/csv", buffer: Buffer.from("a,b\n1,2") });
    await panel.getByText(/sample.csv.*Gemini/).waitFor();
    await send(panel, "Summarize the table");
    await panel.getByRole("button", { name: "Regenerate response" }).waitFor();
    assert.equal(sent.at(-1).attachment.text, "a,b\n1,2");
    await panel.getByRole("button", { name: "Close Versie AI" }).click();
    assert.equal(await panel.count(), 0);
    await page.close();

    const mobile = await setUpPage(browser, 390);
    const bounds = await mobile.panel.boundingBox();
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 390 && bounds.y + bounds.height <= 880);
    await mobile.panel.getByRole("button", { name: "New chat" }).click();
    assert.equal(await mobile.panel.getByRole("button", { name: "Send" }).isDisabled(), true);
    await mobile.page.close();
    console.log("Versie HTTP contracts, tool link, desktop and mobile chat, streaming, file submission, speech settings and mic permission checks passed.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
