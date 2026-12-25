"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, ExternalLink, Scale, Share2, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/components/i18n/use-dictionary";
import { InlineAlertOptIn } from "@/components/tools/inline-alert-optin";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { GoldPriceSnapshot } from "@/lib/goldverse/types";

type Mode = "bill" | "compare";
type MakingMode = "pct" | "perGram";

type QuoteInput = {
  label: string;
  purity: string;
  ratePerGram: number;
  weight: number;
  makingMode: MakingMode;
  makingVal: number;
  stoneCost: number;
};

type SavedEntry = {
  at: string;
  mode: Mode;
  summary: string;
  url: string;
};

const STORAGE_KEY = "cv_gold_bill_saved_v1";
const BIS_CARE_URL = "https://www.bis.gov.in/hallmarking-overview/consumer-protection/?lang=en";

function fmtInr(n: number) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

function calcQuote(q: QuoteInput) {
  const metal = Math.max(0, q.ratePerGram) * Math.max(0, q.weight);
  const making =
    q.makingMode === "pct"
      ? (metal * Math.max(0, q.makingVal)) / 100
      : Math.max(0, q.makingVal) * Math.max(0, q.weight);
  const stone = Math.max(0, q.stoneCost);
  const subtotal = metal + making + stone;
  const gst = subtotal * 0.03;
  const total = subtotal + gst;
  const makingPct = metal > 0 ? (making / metal) * 100 : 0;
  return { metal, making, stone, subtotal, gst, total, makingPct };
}

function numParam(sp: URLSearchParams, key: string, fallback: number): number {
  const raw = sp.get(key);
  if (raw == null || raw === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function GoldBillChecker({ initialMode = "bill" }: { initialMode?: Mode }) {
  const locale = useLocale();
  const isHi = locale === "hi";
  const [mode, setMode] = useState<Mode>(initialMode);
  const [purity, setPurity] = useState("22k");
  const [ratePerGram, setRatePerGram] = useState(7400);
  const [weight, setWeight] = useState(10);
  const [makingMode, setMakingMode] = useState<MakingMode>("pct");
  const [makingVal, setMakingVal] = useState(12);
  const [stoneCost, setStoneCost] = useState(0);
  const [quotedTotal, setQuotedTotal] = useState<string>("");
  const [cityName, setCityName] = useState("");

  const [quoteA, setQuoteA] = useState<QuoteInput>({
    label: "Jeweller A",
    purity: "22k",
    ratePerGram: 7400,
    weight: 10,
    makingMode: "pct",
    makingVal: 12,
    stoneCost: 0,
  });
  const [quoteB, setQuoteB] = useState<QuoteInput>({
    label: "Jeweller B",
    purity: "22k",
    ratePerGram: 7450,
    weight: 10,
    makingMode: "perGram",
    makingVal: 650,
    stoneCost: 0,
  });

  const [liveSnapshot, setLiveSnapshot] = useState<GoldPriceSnapshot | null>(null);
  const [loadingRates, setLoadingRates] = useState(false);
  const [saved, setSaved] = useState<SavedEntry[]>([]);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const completedSent = useRef(false);

  const toolSlug = mode === "compare" ? "compare-jeweller-quotes" : "jewellery-price-bill";

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: toolSlug, module_hub: "goldverse" });
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("mode") === "compare") setMode("compare");
      if (sp.get("purity")) setPurity(sp.get("purity")!);
      if (sp.get("city")) setCityName(sp.get("city")!);
      if (sp.get("rate")) {
        setRatePerGram(numParam(sp, "rate", 7400));
      } else {
        // Auto-fill today's live 22K rate when no explicit ?rate= param is provided.
        fetch("/api/goldverse/gold-price")
          .then((r) => (r.ok ? r.json() : null))
          .then((snap: GoldPriceSnapshot | null) => {
            const lead = snap?.rates?.[0];
            if (!lead?.gold22k) return;
            const live22kPerGram = Math.round(lead.gold22k / 10);
            setLiveSnapshot(snap);
            setRatePerGram(live22kPerGram);
            if (!sp.get("aRate")) setQuoteA((q) => ({ ...q, ratePerGram: live22kPerGram }));
            if (!sp.get("bRate")) setQuoteB((q) => ({ ...q, ratePerGram: live22kPerGram }));
          })
          .catch(() => {});
      }
      setWeight(numParam(sp, "weight", 10));
      if (sp.get("mm") === "perGram" || sp.get("mm") === "pct") setMakingMode(sp.get("mm") as MakingMode);
      setMakingVal(numParam(sp, "mv", 12));
      setStoneCost(numParam(sp, "stone", 0));
      if (sp.get("quoted")) setQuotedTotal(sp.get("quoted")!);

      if (sp.get("aRate") || sp.get("bRate")) {
        setQuoteA({
          label: sp.get("aName") || "Jeweller A",
          purity: sp.get("purity") || "22k",
          ratePerGram: numParam(sp, "aRate", 7400),
          weight: numParam(sp, "aW", 10),
          makingMode: sp.get("aMm") === "perGram" ? "perGram" : "pct",
          makingVal: numParam(sp, "aMv", 12),
          stoneCost: numParam(sp, "aSt", 0),
        });
        setQuoteB({
          label: sp.get("bName") || "Jeweller B",
          purity: sp.get("purity") || "22k",
          ratePerGram: numParam(sp, "bRate", 7450),
          weight: numParam(sp, "bW", 10),
          makingMode: sp.get("bMm") === "pct" ? "pct" : "perGram",
          makingVal: numParam(sp, "bMv", 650),
          stoneCost: numParam(sp, "bSt", 0),
        });
      }

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSaved(JSON.parse(raw) as SavedEntry[]);
    } catch {
      // ignore
    }
  }, [toolSlug]);

  function markCompleted() {
    if (completedSent.current) return;
    completedSent.current = true;
    trackToolEvent("tool_completed", { tool_slug: toolSlug, module_hub: "goldverse" });
  }

  async function fetchCityRates() {
    setLoadingRates(true);
    try {
      const res = await fetch("/api/goldverse/gold-price");
      if (res.ok) {
        const snap = (await res.json()) as GoldPriceSnapshot;
        setLiveSnapshot(snap);
        const first = snap.rates.find((r) => r.city.toLowerCase() === (cityName || "mumbai").toLowerCase()) ?? snap.rates[0];
        if (first) {
          applyCityRow(first.city, first);
        }
      }
    } finally {
      setLoadingRates(false);
    }
  }

  function applyCityRow(city: string, row: { gold24k: number; gold22k: number; gold18k: number }, targetPurity = purity) {
    setCityName(city);
    const per10g =
      targetPurity === "24k"
        ? row.gold24k
        : targetPurity === "18k"
          ? row.gold18k
          : targetPurity === "14k"
            ? Math.round(row.gold24k * 0.585)
            : row.gold22k;
    const perG = Math.round(per10g / 10);
    setRatePerGram(perG);
    setQuoteA((prev) => ({ ...prev, ratePerGram: perG, purity: targetPurity }));
    setQuoteB((prev) => ({ ...prev, ratePerGram: perG, purity: targetPurity }));
    markCompleted();
  }

  const billResult = useMemo(
    () => calcQuote({ label: "Bill", purity, ratePerGram, weight, makingMode, makingVal, stoneCost }),
    [purity, ratePerGram, weight, makingMode, makingVal, stoneCost],
  );

  const quotedNum = Number(quotedTotal);
  const hasQuoted = quotedTotal.trim() !== "" && Number.isFinite(quotedNum) && quotedNum > 0;
  const quoteGap = hasQuoted ? quotedNum - billResult.total : 0;
  const impliedPreGst = hasQuoted ? quotedNum / 1.03 : 0;
  const impliedExtraMaking = hasQuoted
    ? Math.max(0, impliedPreGst - billResult.metal - billResult.stone)
    : 0;
  const impliedMakingPct =
    hasQuoted && billResult.metal > 0 ? (impliedExtraMaking / billResult.metal) * 100 : 0;

  const resA = useMemo(() => calcQuote(quoteA), [quoteA]);
  const resB = useMemo(() => calcQuote(quoteB), [quoteB]);
  const savingsDiff = Math.abs(resA.total - resB.total);
  const cheaperLabel =
    resA.total === resB.total
      ? isHi ? "दोनों कोट बराबर हैं" : "Both quotes are equal"
      : resA.total < resB.total
        ? quoteA.label || "Jeweller A"
        : quoteB.label || "Jeweller B";

  function buildShareUrl(): string {
    const url = new URL(window.location.href);
    const sp = new URLSearchParams();
    sp.set("mode", mode);
    if (mode === "bill") {
      sp.set("purity", purity);
      sp.set("rate", String(ratePerGram));
      sp.set("weight", String(weight));
      sp.set("mm", makingMode);
      sp.set("mv", String(makingVal));
      sp.set("stone", String(stoneCost));
      if (hasQuoted) sp.set("quoted", String(quotedNum));
      if (cityName) sp.set("city", cityName);
    } else {
      sp.set("aName", quoteA.label);
      sp.set("aRate", String(quoteA.ratePerGram));
      sp.set("aW", String(quoteA.weight));
      sp.set("aMm", quoteA.makingMode);
      sp.set("aMv", String(quoteA.makingVal));
      sp.set("aSt", String(quoteA.stoneCost));
      sp.set("bName", quoteB.label);
      sp.set("bRate", String(quoteB.ratePerGram));
      sp.set("bW", String(quoteB.weight));
      sp.set("bMm", quoteB.makingMode);
      sp.set("bMv", String(quoteB.makingVal));
      sp.set("bSt", String(quoteB.stoneCost));
    }
    url.search = sp.toString();
    return url.toString();
  }

  function buildSummaryText(): string {
    if (mode === "bill") {
      return [
        `ContentVerse GoldVerse Bill Check (${purity.toUpperCase()}, ${weight}g @ ${fmtInr(ratePerGram)}/g)`,
        `Metal Value: ${fmtInr(billResult.metal)}`,
        `Making Charges (${billResult.makingPct.toFixed(1)}%): ${fmtInr(billResult.making)}`,
        `3% GST: ${fmtInr(billResult.gst)}`,
        `Estimated Fair Bill: ${fmtInr(billResult.total)}`,
        hasQuoted ? `Jeweller Quote: ${fmtInr(quotedNum)} (Diff: ${quoteGap >= 0 ? "+" : ""}${fmtInr(quoteGap)})` : "",
      ]
        .filter(Boolean)
        .join("\n");
    }
    return [
      `ContentVerse GoldVerse Quote Comparison`,
      `${quoteA.label}: ${fmtInr(resA.total)} (Making ${resA.makingPct.toFixed(1)}% = ${fmtInr(resA.making)})`,
      `${quoteB.label}: ${fmtInr(resB.total)} (Making ${resB.makingPct.toFixed(1)}% = ${fmtInr(resB.making)})`,
      `Better Quote: ${cheaperLabel} (Saves ${fmtInr(savingsDiff)})`,
    ].join("\n");
  }

  async function copyShareLink() {
    const shareUrl = buildShareUrl();
    await navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
    markCompleted();
    trackToolEvent("quote_shared", { tool_slug: toolSlug, module_hub: "goldverse", format: mode });
  }

  async function copySummary() {
    await navigator.clipboard.writeText(buildSummaryText());
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
    markCompleted();
    trackToolEvent("result_copied", { tool_slug: toolSlug, module_hub: "goldverse", format: mode });
  }

  function saveCurrent() {
    const entry: SavedEntry = {
      at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      mode,
      summary:
        mode === "bill"
          ? `${purity.toUpperCase()} ${weight}g → Fair ${fmtInr(billResult.total)}${hasQuoted ? ` vs Quote ${fmtInr(quotedNum)}` : ""}`
          : `${quoteA.label} ${fmtInr(resA.total)} vs ${quoteB.label} ${fmtInr(resB.total)} (${cheaperLabel} saves ${fmtInr(savingsDiff)})`,
      url: buildShareUrl(),
    };
    const next = [entry, ...saved].slice(0, 6);
    setSaved(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    markCompleted();
  }

  function clearSaved() {
    setSaved([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  const selectClass = "h-10 w-full px-3 text-sm";

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-6 p-4 sm:p-6">
          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Gold bill tools">
              <Button
                type="button"
                role="tab"
                aria-selected={mode === "bill"}
                variant={mode === "bill" ? "default" : "outline"}
                onClick={() => setMode("bill")}
              >
                {isHi ? "मेरा ज्वेलरी बिल जांचें" : "Check my jewellery bill"}
              </Button>
              <Button
                type="button"
                role="tab"
                aria-selected={mode === "compare"}
                variant={mode === "compare" ? "default" : "outline"}
                onClick={() => setMode("compare")}
                className="gap-1.5"
              >
                <Scale className="h-4 w-4" />
                {isHi ? "दो ज्वेलर कोट की तुलना करें" : "Compare two jeweller quotes"}
              </Button>
            </div>

            <Button type="button" variant="outline" size="sm" onClick={fetchCityRates} disabled={loadingRates}>
              {loadingRates
                ? isHi ? "रेट लोड हो रहे हैं…" : "Loading rates…"
                : isHi ? "लाइव सिटी रेट भरें" : "Auto-fill city rate"}
            </Button>
          </div>

          {liveSnapshot && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs">
              <label className="flex items-center gap-2 font-medium">
                <span>{isHi ? "शहर चुनें:" : "Select city:"}</span>
                <GlassSelect
                  value={cityName}
                  onChange={(e) => {
                    const match = liveSnapshot.rates.find((r) => r.city === e.target.value);
                    if (match) applyCityRow(match.city, match);
                  }}
                  className="h-8 px-2 text-xs"
                >
                  {liveSnapshot.rates.slice(0, 60).map((r) => (
                    <option key={r.city} value={r.city}>
                      {r.city} (22K ₹{Math.round(r.gold22k / 10).toLocaleString("en-IN")}/g)
                    </option>
                  ))}
                </GlassSelect>
              </label>
              <span className="text-muted-foreground">
                {liveSnapshot.isIndicative
                  ? isHi
                    ? "सांकेतिक ऑफलाइन अनुमान — शॉप रेट अवश्य मिलाएं।"
                    : "Indicative offline rate — confirm with your jeweller."
                  : isHi
                    ? `स्रोत: ${liveSnapshot.source} (3% GST अलग से)`
                    : `Source: ${liveSnapshot.source} (3% GST added in bill)`}
              </span>
            </div>
          )}

          {mode === "bill" ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{isHi ? "शुद्धता (Purity)" : "Purity (Karat)"}</span>
                  <GlassSelect
                    value={purity}
                    onChange={(e) => {
                      const nextP = e.target.value;
                      setPurity(nextP);
                      const row = liveSnapshot?.rates.find((r) => r.city === cityName);
                      if (row) applyCityRow(cityName, row, nextP);
                      markCompleted();
                    }}
                    className={selectClass}
                  >
                    <option value="22k">22K (916 BIS)</option>
                    <option value="24k">24K (999)</option>
                    <option value="18k">18K (750)</option>
                    <option value="14k">14K (585)</option>
                  </GlassSelect>
                </label>

                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{isHi ? "सोने का रेट (₹/ग्राम)" : "Gold Rate per Gram (₹/g)"}</span>
                  <Input
                    type="number"
                    min="1"
                    step="10"
                    value={ratePerGram}
                    onChange={(e) => {
                      setRatePerGram(Number(e.target.value) || 0);
                      markCompleted();
                    }}
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{isHi ? "शुद्ध वजन (ग्राम)" : "Net Gold Weight (Grams)"}</span>
                  <Input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={weight}
                    onChange={(e) => {
                      setWeight(Number(e.target.value) || 0);
                      markCompleted();
                    }}
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{isHi ? "मेकिंग चार्ज प्रकार" : "Making Charge Mode"}</span>
                  <GlassSelect
                    value={makingMode}
                    onChange={(e) => {
                      setMakingMode(e.target.value as MakingMode);
                      markCompleted();
                    }}
                    className={selectClass}
                  >
                    <option value="pct">{isHi ? "मेटल वैल्यू का %" : "% of Metal Value"}</option>
                    <option value="perGram">{isHi ? "फ्लैट ₹ प्रति ग्राम" : "Flat ₹ per Gram"}</option>
                  </GlassSelect>
                </label>

                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{isHi ? "मेकिंग चार्ज मान" : "Making Charge Value"}</span>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={makingVal}
                    onChange={(e) => {
                      setMakingVal(Number(e.target.value) || 0);
                      markCompleted();
                    }}
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{isHi ? "स्टोन / अन्य शुल्क (₹)" : "Stone / Hallmarking Charges (₹)"}</span>
                  <Input
                    type="number"
                    min="0"
                    step="100"
                    value={stoneCost}
                    onChange={(e) => {
                      setStoneCost(Number(e.target.value) || 0);
                      markCompleted();
                    }}
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-medium sm:col-span-2 lg:col-span-3">
                  <span>
                    {isHi
                      ? "ज्वेलर द्वारा बताया गया कुल बिल (₹, वैकल्पिक — तुलना के लिए)"
                      : "Shop Quoted Total Bill (₹, optional — enter to audit overcharge)"}
                  </span>
                  <Input
                    type="number"
                    min="0"
                    step="100"
                    placeholder={isHi ? "जैसे 88500" : "e.g. 88500"}
                    value={quotedTotal}
                    onChange={(e) => {
                      setQuotedTotal(e.target.value);
                      markCompleted();
                    }}
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 border-t pt-5">
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5">
                  <p className="text-xs text-muted-foreground">
                    {isHi ? "अनुमानित सही बिल (3% GST सहित)" : "Estimated Fair Bill (incl. 3% GST)"}
                  </p>
                  <p className="mt-1 text-xl font-bold">{fmtInr(billResult.total)}</p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">{isHi ? "मेटल वैल्यू" : "Metal Value"}</p>
                  <p className="mt-1 text-lg font-bold">{fmtInr(billResult.metal)}</p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">
                    {isHi ? `मेकिंग (${billResult.makingPct.toFixed(1)}%)` : `Making (${billResult.makingPct.toFixed(1)}%)`}
                  </p>
                  <p className="mt-1 text-lg font-bold">{fmtInr(billResult.making)}</p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">{isHi ? "3% GST" : "3% GST"}</p>
                  <p className="mt-1 text-lg font-bold">{fmtInr(billResult.gst)}</p>
                </div>
              </div>

              {hasQuoted && (
                <div
                  className={`rounded-xl border p-4 text-sm space-y-1.5 ${
                    quoteGap > 500
                      ? "border-amber-500/40 bg-amber-500/10"
                      : "border-emerald-500/40 bg-emerald-500/10"
                  }`}
                >
                  <p className="font-semibold">
                    {quoteGap > 500
                      ? isHi
                        ? `ज्वेलर का कोट आपके अनुमान से ${fmtInr(quoteGap)} अधिक है`
                        : `Shop quote is ${fmtInr(quoteGap)} higher than your benchmark`
                      : quoteGap < -500
                        ? isHi
                          ? `ज्वेलर का कोट ${fmtInr(Math.abs(quoteGap))} कम है — शुद्धता और वजन (HUID) की पुष्टि करें`
                          : `Shop quote is ${fmtInr(Math.abs(quoteGap))} lower — verify purity, net weight & HUID`
                        : isHi
                          ? "ज्वेलर का कोट आपके बेंचमार्क के बिल्कुल करीब है"
                          : "Shop quote closely matches your benchmark"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isHi
                      ? `आपके कोट में प्रभावी मेकिंग/अतिरिक्त शुल्क ~${impliedMakingPct.toFixed(1)}% (${fmtInr(impliedExtraMaking)}) बैठता है (3% GST अलग करके)।`
                      : `Implied making/wastage charge in the quoted bill is ~${impliedMakingPct.toFixed(1)}% (${fmtInr(impliedExtraMaking)}) before 3% GST.`}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid gap-4 lg:grid-cols-2">
                {[
                  { key: "A", quote: quoteA, setter: setQuoteA },
                  { key: "B", quote: quoteB, setter: setQuoteB },
                ].map(({ key, quote, setter }) => {
                  const calc = key === "A" ? resA : resB;
                  return (
                    <div key={key} className="space-y-3 rounded-xl border p-4 bg-muted/10">
                      <div className="flex items-center justify-between gap-2">
                        <Input
                          value={quote.label}
                          onChange={(e) => {
                            setter((prev) => ({ ...prev, label: e.target.value }));
                            markCompleted();
                          }}
                          className="h-9 max-w-[200px] font-semibold"
                          aria-label={`Jeweller ${key} name`}
                        />
                        <span className="text-sm font-bold text-primary">{fmtInr(calc.total)}</span>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="text-xs font-medium space-y-1">
                          <span>{isHi ? "रेट (₹/ग्राम)" : "Rate (₹/g)"}</span>
                          <Input
                            type="number"
                            min="1"
                            step="10"
                            value={quote.ratePerGram}
                            onChange={(e) => setter((p) => ({ ...p, ratePerGram: Number(e.target.value) || 0 }))}
                          />
                        </label>
                        <label className="text-xs font-medium space-y-1">
                          <span>{isHi ? "वजन (ग्राम)" : "Weight (g)"}</span>
                          <Input
                            type="number"
                            min="0.1"
                            step="0.1"
                            value={quote.weight}
                            onChange={(e) => setter((p) => ({ ...p, weight: Number(e.target.value) || 0 }))}
                          />
                        </label>
                        <label className="text-xs font-medium space-y-1">
                          <span>{isHi ? "मेकिंग प्रकार" : "Making type"}</span>
                          <GlassSelect
                            value={quote.makingMode}
                            onChange={(e) => setter((p) => ({ ...p, makingMode: e.target.value as MakingMode }))}
                            className={selectClass}
                          >
                            <option value="pct">% of Metal</option>
                            <option value="perGram">₹ / Gram</option>
                          </GlassSelect>
                        </label>
                        <label className="text-xs font-medium space-y-1">
                          <span>{isHi ? "मेकिंग मान" : "Making value"}</span>
                          <Input
                            type="number"
                            min="0"
                            step="1"
                            value={quote.makingVal}
                            onChange={(e) => setter((p) => ({ ...p, makingVal: Number(e.target.value) || 0 }))}
                          />
                        </label>
                        <label className="text-xs font-medium space-y-1 sm:col-span-2">
                          <span>{isHi ? "स्टोन / अतिरिक्त शुल्क (₹)" : "Stone / Other Charges (₹)"}</span>
                          <Input
                            type="number"
                            min="0"
                            step="100"
                            value={quote.stoneCost}
                            onChange={(e) => setter((p) => ({ ...p, stoneCost: Number(e.target.value) || 0 }))}
                          />
                        </label>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Metal {fmtInr(calc.metal)} · Making {fmtInr(calc.making)} ({calc.makingPct.toFixed(1)}%) · GST {fmtInr(calc.gst)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm">
                <p className="font-bold">
                  {savingsDiff < 1
                    ? cheaperLabel
                    : isHi
                      ? `${cheaperLabel} से ${fmtInr(savingsDiff)} की बचत हो रही है`
                      : `${cheaperLabel} saves ${fmtInr(savingsDiff)} on total bill`}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {isHi
                    ? "कम कीमत के साथ हमेशा 6-अंकों का BIS HUID और नेट गोल्ड वज़न (स्टोन हटाकर) अवश्य जांचें।"
                    : "Along with the lower quote, verify the 6-digit BIS HUID mark and net gold weight (excluding stone weight)."}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={copySummary} className="gap-1.5">
              {copiedSummary ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedSummary ? (isHi ? "सारांश कॉपी हुआ" : "Copied summary") : (isHi ? "सारांश कॉपी करें" : "Copy summary")}
            </Button>
            <Button type="button" variant="outline" onClick={copyShareLink} className="gap-1.5">
              {copiedLink ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {copiedLink ? (isHi ? "शेयर लिंक कॉपी हुआ" : "Share link copied") : (isHi ? "शेयर करने योग्य लिंक कॉपी करें" : "Copy shareable link")}
            </Button>
            <Button type="button" variant="outline" onClick={saveCurrent}>
              {isHi ? "इस डिवाइस पर सेव करें" : "Save comparison"}
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5 text-xs">
            <span className="inline-flex items-center gap-2 text-muted-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amber-500" />
              {isHi
                ? "खरीदने से पहले आधिकारिक BIS Care ऐप या BIS पोर्टल पर 6-अंकों का HUID कोड ज़रूर जांचें।"
                : "Verify the 6-character HUID code on official BIS Care before paying."}
            </span>
            <a
              href={BIS_CARE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-amber-500 hover:underline"
            >
              BIS Care Official Guide
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {saved.length > 0 && (
            <div className="space-y-2 rounded-xl border bg-muted/20 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-semibold">
                  {isHi ? "सेव किए गए बिल / कोट (इस डिवाइस पर)" : "Saved bill checks & comparisons (on this device)"}
                </p>
                <button
                  type="button"
                  onClick={clearSaved}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" /> Clear
                </button>
              </div>
              <ul className="space-y-1.5">
                {saved.map((item, i) => (
                  <li key={i} className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted-foreground">{item.at} — {item.summary}</span>
                    <a href={item.url} className="text-primary hover:underline">Open</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <InlineAlertOptIn
        topic="gold_price_alerts"
        defaultPreference={cityName ? `${cityName} ${purity.toUpperCase()}` : `${purity.toUpperCase()} Gold`}
        toolSlug={toolSlug}
        moduleHub="goldverse"
        titleEn="Get gold & silver rate digest alerts"
        titleHi="सोने और चांदी के भाव डाइजेस्ट अलर्ट पाएं"
        descriptionEn="Optional email digest sent when live rate feeds are active. Always verify final shop quotes directly with your jeweller."
        descriptionHi="लाइव रेट फ़ीड के आधार पर वैकल्पिक ईमेल डाइजेस्ट। अंतिम बिल की पुष्टि हमेशा अपने ज्वेलर से करें।"
      />
    </div>
  );
}
