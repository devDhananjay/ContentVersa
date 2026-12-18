"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, Download, ExternalLink, FileSpreadsheet, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import {
  MARKETPLACE_DEFAULTS,
  SAMPLE_SETTLEMENT_CSVS,
  buildAuditReportCsv,
  compareSellerOrderIds,
  reconcileSettlementCsv,
  type MarketplaceId,
  type SellerFeeAssumptions,
} from "@/lib/tools/seller-payout";

function fmtInr(n: number) {
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function SellerPayoutCheck() {
  const locale = useLocale();
  const isHi = locale === "hi";
  const [marketplace, setMarketplace] = useState<MarketplaceId>("meesho");
  const [fees, setFees] = useState<SellerFeeAssumptions>(MARKETPLACE_DEFAULTS.meesho);
  const [settlement, setSettlement] = useState<{ text: string; format: "meesho" | "amazon" | "csv" } | null>(null);
  const csvText = settlement?.text ?? "";
  const [fileName, setFileName] = useState<string>("");
  const [filter, setFilter] = useState<"all" | "flagged" | "returns">("all");
  const [uploadError, setUploadError] = useState("");
  const [orderComparison, setOrderComparison] = useState<ReturnType<typeof compareSellerOrderIds> | null>(null);
  const [comparisonError, setComparisonError] = useState("");
  const uploadRequest = useRef(0);
  const trackedSettlement = useRef<typeof settlement>(null);

  // Pilot enquiry state
  const [pilotEmail, setPilotEmail] = useState("");
  const [pilotStore, setPilotStore] = useState("");
  const [pilotVolume, setPilotVolume] = useState("500–2,000 orders/month");
  const [pilotConsent, setPilotConsent] = useState(false);
  const [pilotBusy, setPilotBusy] = useState(false);
  const [pilotMsg, setPilotMsg] = useState("");
  const [pilotErr, setPilotErr] = useState("");

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "marketplace-seller-payout", module_hub: "business" });
  }, []);

  function selectMarketplace(next: MarketplaceId) {
    setMarketplace(next);
    setFees(MARKETPLACE_DEFAULTS[next]);
  }

  function loadSample(kind: "meesho" | "amazon") {
    uploadRequest.current += 1;
    setUploadError("");
    setOrderComparison(null);
    setComparisonError("");
    selectMarketplace(kind);
    setSettlement({ text: SAMPLE_SETTLEMENT_CSVS[kind], format: kind });
    setFileName(`sample-${kind}-settlement.csv`);
    trackToolEvent("tool_started", { tool_slug: "marketplace-seller-payout", module_hub: "business", format: kind });
  }

  async function onFileUpload(file: File | undefined) {
    if (!file) return;
    const request = ++uploadRequest.current;
    setUploadError("");
    if (file.size > 15 * 1024 * 1024 || file.size === 0) {
      setUploadError(isHi ? "15 MB तक की गैर-खाली CSV चुनें।" : "Choose a non-empty CSV up to 15 MB.");
      return;
    }
    try {
      const text = await file.text();
      if (request !== uploadRequest.current) return;
      if (!text.trim()) {
        setUploadError(isHi ? "CSV खाली है।" : "The CSV is empty.");
        return;
      }
      setOrderComparison(null);
      setComparisonError("");
      setSettlement({ text, format: "csv" });
      setFileName(file.name);
      trackToolEvent("tool_started", { tool_slug: "marketplace-seller-payout", module_hub: "business", format: "csv" });
    } catch {
      if (request === uploadRequest.current) setUploadError(isHi ? "CSV फ़ाइल नहीं पढ़ी जा सकी।" : "The CSV could not be read.");
    }
  }

  async function compareOrders(file: File) {
    const request = ++uploadRequest.current;
    setOrderComparison(null);
    setComparisonError("");
    try {
      if (file.size > 15 * 1024 * 1024) throw new Error("Choose a CSV file up to 15 MB.");
      const ordersCsv = await file.text();
      if (request === uploadRequest.current) setOrderComparison(compareSellerOrderIds(ordersCsv, csvText));
    } catch (error) {
      if (request === uploadRequest.current) setComparisonError(error instanceof Error ? error.message : "Could not compare the CSV files.");
    }
  }

  const reconciliation = useMemo(() => {
    if (!csvText.trim()) return null;
    return reconcileSettlementCsv(csvText, fees);
  }, [csvText, fees]);

  useEffect(() => {
    if (settlement && reconciliation && trackedSettlement.current !== settlement) {
      trackedSettlement.current = settlement;
      trackToolEvent(reconciliation.summary ? "tool_completed" : "tool_failed", {
        tool_slug: "marketplace-seller-payout",
        module_hub: "business",
        format: settlement.format,
      });
    }
  }, [reconciliation, settlement]);

  const visibleRows = useMemo(() => {
    const rows = reconciliation?.summary?.rows ?? [];
    if (filter === "flagged") return rows.filter((r) => r.flag !== "ok" && r.flag !== "overpaid");
    if (filter === "returns") return rows.filter((r) => r.status === "return" || r.status === "rto");
    return rows;
  }, [reconciliation, filter]);

  function downloadAuditCsv() {
    if (!reconciliation?.summary) return;
    const csv = buildAuditReportCsv(reconciliation.summary);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${marketplace}-payout-audit-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    trackToolEvent("file_downloaded", {
      tool_slug: "marketplace-seller-payout",
      module_hub: "business",
      format: settlement?.format,
    });
  }

  async function submitPilotEnquiry(e: FormEvent) {
    e.preventDefault();
    if (!pilotConsent || pilotBusy) return;
    setPilotBusy(true);
    setPilotMsg("");
    setPilotErr("");
    try {
      const res = await fetch("/api/tools/business-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "seller_pilot",
          institution: pilotStore.trim() || `${marketplace.toUpperCase()} Seller`,
          contactName: pilotStore.trim() || "Marketplace Seller",
          email: pilotEmail,
          studentCount: pilotVolume,
          notes: `Marketplace: ${marketplace}. Interested in monthly payout reconciliation & assisted audit pilot.`,
          consent: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit request.");
      trackToolEvent("business_enquiry_submitted", {
        tool_slug: "marketplace-seller-payout",
        module_hub: "business",
      });
      setPilotMsg(
        isHi
          ? `पायलट अनुरोध सेव हो गया (Ref: ${data.referenceId})। हम अगले सेटलमेंट साइकिल में आपसे संपर्क करेंगे।`
          : `Pilot request recorded (Ref: ${data.referenceId}). We will reach out with onboarding steps for your next settlement cycle.`,
      );
      setPilotEmail("");
      setPilotStore("");
    } catch (err) {
      setPilotErr(err instanceof Error ? err.message : "Could not record request.");
    } finally {
      setPilotBusy(false);
    }
  }

  const selectClass = "h-10 w-full px-3 text-sm";

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-6 p-4 sm:p-6">
          {/* Step 1: Load Settlement CSV */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">
                  {isHi ? "1. सेटलमेंट CSV अपलोड करें या सैंपल आज़माएं" : "1. Open your settlement CSV (browser-only)"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {isHi
                    ? "आपकी CSV फ़ाइल सर्वर पर अपलोड नहीं होती — सारा हिसाब आपके ब्राउज़र में ही होता है।"
                    : "Your settlement file stays strictly in your browser and is never uploaded to any server."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => loadSample("meesho")} className="gap-1.5">
                  <FileSpreadsheet className="h-4 w-4" />
                  {isHi ? "सैंपल Meesho CSV" : "Sample Meesho CSV"}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => loadSample("amazon")} className="gap-1.5">
                  <FileSpreadsheet className="h-4 w-4" />
                  {isHi ? "सैंपल Amazon CSV" : "Sample Amazon CSV"}
                </Button>
              </div>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border p-5 text-center transition hover:border-primary/50 hover:bg-muted/20">
              <Upload className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">
                {fileName
                  ? `${isHi ? "चुनी गई फ़ाइल:" : "Loaded:"} ${fileName}`
                  : isHi
                    ? "Meesho / Amazon / Flipkart सेटलमेंट CSV चुनें"
                    : "Choose Meesho / Amazon / Flipkart / Shopify settlement CSV"}
              </span>
              <span className="text-xs text-muted-foreground">
                {isHi
                  ? "आवश्यक कॉलम: Order ID, Status, Selling Price, Net Settlement / Payout"
                  : "Supports columns like order_id, status, selling_price, received_payout / final_settlement"}
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => {
                  void onFileUpload(e.target.files?.[0]);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            {uploadError && <p role="alert" className="text-sm text-destructive">{uploadError}</p>}
          </div>

          {/* Step 2: Manual Fee Inputs */}
          <div className="space-y-3 border-t pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">
                {isHi ? "2. मैनुअल शुल्क नियम (अपेक्षित पेआउट की गणना के लिए)" : "2. Manual fee assumptions (for expected payout baseline)"}
              </h3>
              <GlassSelect
                aria-label="Marketplace preset"
                value={marketplace}
                onChange={(e) => selectMarketplace(e.target.value as MarketplaceId)}
                className="h-9 px-3 text-xs font-medium"
              >
                <option value="meesho">Meesho Supplier (0% Comm.)</option>
                <option value="amazon">Amazon India</option>
                <option value="flipkart">Flipkart Seller</option>
                <option value="shopify">Shopify D2C</option>
              </GlassSelect>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block space-y-1 text-xs font-medium">
                <span>{isHi ? "कमीशन / रेफ़रल (%)" : "Commission / Referral (%)"}</span>
                <Input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  value={fees.commissionPct}
                  onChange={(e) => setFees((f) => ({ ...f, commissionPct: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="block space-y-1 text-xs font-medium">
                <span>{isHi ? "फिक्स्ड / क्लोज़िंग शुल्क (₹)" : "Fixed / Closing Fee (₹)"}</span>
                <Input
                  type="number"
                  min="0"
                  step="5"
                  value={fees.fixedClosingFee}
                  onChange={(e) => setFees((f) => ({ ...f, fixedClosingFee: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="block space-y-1 text-xs font-medium">
                <span>{isHi ? "फॉरवर्ड शिपिंग (₹)" : "Forward Shipping Fee (₹)"}</span>
                <Input
                  type="number"
                  min="0"
                  step="5"
                  value={fees.forwardShippingFee}
                  onChange={(e) => setFees((f) => ({ ...f, forwardShippingFee: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="block space-y-1 text-xs font-medium">
                <span>{isHi ? "रिटर्न / रिवर्स शिपिंग पेनल्टी (₹)" : "Return Reverse-Shipping Recovery (₹)"}</span>
                <Input
                  type="number"
                  min="0"
                  step="5"
                  value={fees.reverseReturnPenalty}
                  onChange={(e) => setFees((f) => ({ ...f, reverseReturnPenalty: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="block space-y-1 text-xs font-medium">
                <span>{isHi ? "TCS + TDS (%)" : "TCS + TDS (%)"}</span>
                <Input
                  type="number"
                  min="0"
                  max="5"
                  step="0.25"
                  value={fees.tcsTdsPct}
                  onChange={(e) => setFees((f) => ({ ...f, tcsTdsPct: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="block space-y-1 text-xs font-medium">
                <span>{isHi ? "फ्लैग टॉलरेंस (₹)" : "Discrepancy Tolerance (₹)"}</span>
                <Input
                  type="number"
                  min="1"
                  step="5"
                  value={fees.toleranceInr}
                  onChange={(e) => setFees((f) => ({ ...f, toleranceInr: Number(e.target.value) || 10 }))}
                />
              </label>
            </div>
          </div>

          {reconciliation?.error && (
            <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {reconciliation.error}
            </p>
          )}
          {Boolean(reconciliation?.summary?.repeatedOrderIds) && (
            <p role="status" className="rounded-lg border border-amber-500/40 p-3 text-sm">
              {isHi
                ? `${reconciliation?.summary?.repeatedOrderIds} ऑर्डर ID एक से ज़्यादा पंक्तियों में हैं। कुल में सभी पंक्तियाँ शामिल हैं।`
                : `${reconciliation?.summary?.repeatedOrderIds} order ID(s) appear on multiple rows. Totals include all rows. Check for repeat entries or separate adjustments before using the totals.`}
            </p>
          )}
          {reconciliation?.summary && (
            <details className="space-y-3 rounded-lg border p-3 text-sm">
              <summary className="cursor-pointer font-semibold">{isHi ? "ऑर्डर CSV से मिलाएँ" : "Compare with an order CSV"}</summary>
              <label className="grid max-w-md gap-2">
                <span>{isHi ? "एक ही अवधि की ऑर्डर CSV चुनें" : "Choose an order export for the same settlement period"}</span>
                <Input type="file" accept=".csv,text/csv" onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (file) void compareOrders(file);
                }} />
              </label>
              {comparisonError && <p role="alert" className="text-destructive">{comparisonError}</p>}
              {orderComparison && (
                <div className="space-y-2" role="status">
                  <p>{isHi ? "मेल खाने वाले ऑर्डर" : "Matched IDs"} {orderComparison.matched}</p>
                  <p className="break-all">
                    {isHi ? "सेटलमेंट में नहीं मिले" : "Missing from settlement"} {orderComparison.missing.length}
                    {orderComparison.missing.length > 0 && ` · ${orderComparison.missing.slice(0, 10).join(", ")}`}
                  </p>
                  <p className="break-all">
                    {isHi ? "केवल सेटलमेंट में मिले" : "Found only in settlement"} {orderComparison.settlementOnly.length}
                    {orderComparison.settlementOnly.length > 0 && ` · ${orderComparison.settlementOnly.slice(0, 10).join(", ")}`}
                  </p>
                  {orderComparison.blankRows > 0 && (
                    <p>{isHi ? "खाली ID वाली पंक्तियाँ छोड़ी गईं" : "Rows skipped because their ID was blank"} {orderComparison.blankRows}</p>
                  )}
                </div>
              )}
            </details>
          )}

          {/* Step 3: Reconciliation Output */}
          {reconciliation?.summary && (
            <div className="space-y-5 border-t pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold">
                  {isHi ? "3. पेआउट मिलान रिपोर्ट (Reconciliation)" : "3. Payout Audit Summary"}
                </h3>
                <Button type="button" onClick={downloadAuditCsv} className="gap-1.5">
                  <Download className="h-4 w-4" />
                  {isHi ? "ऑडिट रिपोर्ट CSV डाउनलोड करें" : "Download Audit Report CSV"}
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-primary/40 bg-primary/5 p-3.5">
                  <p className="text-xs text-muted-foreground">
                    {isHi ? "अपेक्षित vs प्राप्त पेआउट" : "Expected vs Received"}
                  </p>
                  <p className="mt-1 text-base font-bold">
                    {fmtInr(reconciliation.summary.totalExpectedPayout)} → {fmtInr(reconciliation.summary.totalReceivedPayout)}
                  </p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">
                    {isHi ? "नेट अंतर (Variance)" : "Net Payout Variance"}
                  </p>
                  <p className={`mt-1 text-lg font-bold ${reconciliation.summary.netVariance < 0 ? "text-amber-500" : "text-emerald-500"}`}>
                    {reconciliation.summary.netVariance >= 0 ? "+" : ""}
                    {fmtInr(reconciliation.summary.netVariance)}
                  </p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">
                    {isHi ? "अतिरिक्त / अप्रत्याशित कटौती" : "Unexpected Deductions"}
                  </p>
                  <p className="mt-1 text-lg font-bold text-destructive">
                    {fmtInr(reconciliation.summary.unexpectedDeductionTotal)}
                  </p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">
                    {isHi ? "रिटर्न व RTO ऑर्डर" : "Returns & RTO Orders"}
                  </p>
                  <p className="mt-1 text-lg font-bold">
                    {reconciliation.summary.returnOrders} ret · {reconciliation.summary.rtoOrders} RTO
                  </p>
                </div>
              </div>

              {/* Filter tabs */}
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>
                  All ({reconciliation.summary.totalOrders})
                </Button>
                <Button type="button" size="sm" variant={filter === "flagged" ? "default" : "outline"} onClick={() => setFilter("flagged")}>
                  Flagged ({reconciliation.summary.flaggedCount})
                </Button>
                <Button type="button" size="sm" variant={filter === "returns" ? "default" : "outline"} onClick={() => setFilter("returns")}>
                  Returns &amp; RTO ({reconciliation.summary.returnOrders + reconciliation.summary.rtoOrders})
                </Button>
              </div>

              <div className="max-h-96 overflow-auto rounded-xl border">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-muted">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Order ID</th>
                      <th className="px-3 py-2 font-semibold">SKU</th>
                      <th className="px-3 py-2 font-semibold">Status</th>
                      <th className="px-3 py-2 font-semibold text-right">Sale</th>
                      <th className="px-3 py-2 font-semibold text-right">Expected</th>
                      <th className="px-3 py-2 font-semibold text-right">Received</th>
                      <th className="px-3 py-2 font-semibold text-right">Diff</th>
                      <th className="px-3 py-2 font-semibold">Audit Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.map((row, idx) => (
                      <tr key={`${row.orderId}-${idx}`} className="border-t">
                        <td className="px-3 py-2 font-medium">{row.orderId}</td>
                        <td className="px-3 py-2 text-muted-foreground">{row.sku}</td>
                        <td className="px-3 py-2">
                          <Badge variant={row.flag === "unexpected_deduction" ? "destructive" : row.status === "delivered" ? "secondary" : "outline"}>
                            {row.rawStatus}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">{fmtInr(row.grossSale)}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{fmtInr(row.expectedPayout)}</td>
                        <td className="px-3 py-2 text-right tabular-nums font-medium">{fmtInr(row.receivedPayout)}</td>
                        <td className={`px-3 py-2 text-right tabular-nums font-semibold ${row.variance < -fees.toleranceInr ? "text-destructive" : ""}`}>
                          {row.variance >= 0 ? "+" : ""}
                          {fmtInr(row.variance)}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">
                          {row.flag === "unexpected_deduction" && <AlertTriangle className="mr-1 inline h-3.5 w-3.5 text-destructive" />}
                          {row.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Paid Pilot & Disclosed Shipping Partner Referral */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-primary/25 bg-primary/[0.03]">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <h3 className="text-base font-semibold">
                {isHi ? "मासिक रिकंसिलिएशन पायलट (Assisted Setup)" : "Monthly Payout Audit & Bulk Export Pilot"}
              </h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isHi
                ? "बेसिक टूल हमेशा मुफ्त है। यदि आप हर सेटलमेंट साइकिल में थोक SKU ऑडिट या असिस्टेड रिपोर्ट चाहते हैं, तो हमारे अर्ली सेलर पायलट के लिए अनुरोध भेजें।"
                : "Basic CSV audit stays free. Join our early seller pilot for multi-file bulk reconciliation, SKU-level overcharge claims, and monthly settlement reports."}
            </p>
            <form onSubmit={submitPilotEnquiry} className="space-y-2.5">
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  required
                  value={pilotStore}
                  onChange={(e) => setPilotStore(e.target.value)}
                  placeholder={isHi ? "स्टोर / कंपनी नाम" : "Store or business name"}
                />
                <Input
                  required
                  type="email"
                  value={pilotEmail}
                  onChange={(e) => setPilotEmail(e.target.value)}
                  placeholder="seller@store.com"
                />
              </div>
              <GlassSelect
                value={pilotVolume}
                onChange={(e) => setPilotVolume(e.target.value)}
                className={selectClass}
                aria-label="Monthly order volume"
              >
                <option value="Under 500 orders/month">Under 500 orders / month</option>
                <option value="500–2,000 orders/month">500 – 2,000 orders / month</option>
                <option value="2,000+ orders/month">2,000+ orders / month (Bulk / CA)</option>
              </GlassSelect>
              <label className="flex items-start gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={pilotConsent}
                  onChange={(e) => setPilotConsent(e.target.checked)}
                  className="mt-0.5 accent-primary"
                  required
                />
                <span>
                  {isHi
                    ? "मैं पायलट प्रोग्राम के बारे में संपर्क किए जाने की सहमति देता/देती हूँ।"
                    : "I consent to be contacted regarding the assisted seller reconciliation pilot."}
                </span>
              </label>
              <Button type="submit" size="sm" disabled={pilotBusy || !pilotConsent}>
                {pilotBusy ? "Sending…" : isHi ? "पायलट एक्सेस मांगें" : "Request Seller Pilot Access"}
              </Button>
            </form>
            {pilotErr && <p role="alert" className="text-xs text-destructive">{pilotErr}</p>}
            {pilotMsg && (
              <p role="status" className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                {pilotMsg}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold">
                {isHi ? "RTO और शिपिंग लागत कम करें" : "Reduce RTO & Shipping Deductions"}
              </h3>
              <Badge variant="outline">Partner Disclosure</Badge>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isHi
                ? "यदि आपके पेआउट में RTO या रिवर्स शिपिंग कटौती अधिक है, तो मल्टी-कूरियर एग्रीगेटर और NDR वेरिफ़िकेशन का उपयोग करके RTO कम किया जा सकता है।"
                : "If RTO or reverse-shipping charges are eating into your settlements, compare multi-courier aggregators with automated NDR verification."}
            </p>
            <div className="rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground space-y-2">
              <p>
                <strong>{isHi ? "अफ़िलिएट प्रकटीकरण:" : "Affiliate / Partner Disclosure:"}</strong>{" "}
                {isHi
                  ? "यदि आप पार्टनर लिंक के माध्यम से साइन-अप करते हैं तो ContentVerse को रेफ़रल कमीशन मिल सकता है (ASCI दिशानिर्देशों के अनुरूप)।"
                  : "ContentVerse may earn a referral fee if you register through partner links below (disclosed per ASCI guidelines)."}
              </p>
              <a
                href="https://www.shiprocket.in/partners/"
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
              >
                Explore Shiprocket Logistics &amp; Partner Program
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
