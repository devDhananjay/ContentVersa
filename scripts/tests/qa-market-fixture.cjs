const originalFetch = globalThis.fetch;

globalThis.fetch = async function qaFetch(input, options) {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  if (["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) {
    return originalFetch(input, options);
  }

  if (process.env.QA_MARKET_MODE === "slow" && /(?:nseindia\.com|bseindia\.com)$/.test(url.hostname)) {
    return new Promise((_, reject) => {
      const signal = options?.signal;
      if (signal?.aborted) reject(signal.reason);
      else signal?.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  }
  if (url.hostname === "www.nseindia.com" && url.pathname === "/api/allIndices") {
    return Response.json({ data: [{ index: "NIFTY 50", last: 24000, variation: 120, percentChange: 0.5 }] });
  }
  if (url.hostname === "api.bseindia.com" && url.pathname.includes("GetSensexData")) {
    return Response.json([{ ltp: "80,000", chg: "400", perchg: "0.5" }]);
  }
  if (["www.nseindia.com", "www.bseindia.com"].includes(url.hostname) && url.pathname === "/") {
    return new Response("QA market fixture");
  }
  return new Response(null, { status: 503 });
};
