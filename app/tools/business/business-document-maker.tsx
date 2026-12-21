"use client";

import { waitForToolPaint } from "@/lib/tools/use-tool-action";

import { DocumentPreview } from "@/components/tools/document-preview";
import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useRef, useState } from "react";
import { Building2, Hash, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatInr } from "@/lib/tools/finance-rules";
import { importInvoiceItems, INVOICE_CSV_TEMPLATE, MAX_INVOICE_CSV_BYTES, MAX_INVOICE_ITEMS, type InvoiceLineItem as LineItem } from "@/lib/tools/invoice-csv";

const DOC_TYPES = [
  "GST Tax Invoice",
  "Non-GST Invoice",
  "Proforma Invoice",
  "Quotation",
  "Purchase Order",
  "Delivery Challan",
  "Payment Receipt",
  "Credit Note",
  "Debit Note",
  "Estimate",
  "Expense Voucher",
  "Business Letterhead",
  "Freelance Invoice",
  "Packing Slip",
] as const;

const DRAFT_KEY = "cv_bizverse_doc_draft_v1";

export function BusinessDocumentMaker() {
  const [docType, setDocType] = useState<string>("GST Tax Invoice");
  const [docNumber, setDocNumber] = useState("INV-2026-001");
  const [docDate, setDocDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [sellerName, setSellerName] = useState("Your Business Name");
  const [sellerGstin, setSellerGstin] = useState("");
  const [sellerAddress, setSellerAddress] = useState("City, State, PIN");
  const [buyerName, setBuyerName] = useState("Customer / Client Name");
  const [buyerGstin, setBuyerGstin] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("Customer Address");
  const [supplyMode, setSupplyMode] = useState<"intra" | "inter">("intra");
  const [bankDetails, setBankDetails] = useState("Bank: Example Bank | A/C: XXXXXX | IFSC: XXXX0000000");
  const [terms, setTerms] = useState("Payment due within 15 days.");
  const [notes, setNotes] = useState("Thank you for your business.");
  const [logoDataUrl, setLogoDataUrl] = useState<string>("");
  const [items, setItems] = useState<LineItem[]>([
    { description: "Product / Service Item 1", hsn: "998314", qty: 1, rate: 10000, discountPct: 0, taxPct: 18 },
  ]);
  const [draftMsg, setDraftMsg] = useState("");
  const [pdfAction, setPdfAction] = useState<"preview" | "download" | null>(null);
  const [pdfPreview, setPdfPreview] = useState<Blob | null>(null);
  const [pdfError, setPdfError] = useState("");
  const [csvStatus, setCsvStatus] = useState("");
  const [pendingItems, setPendingItems] = useState<LineItem[]>([]);
  const importRequest = useRef(0);

  const isNonTaxDoc = docType === "Non-GST Invoice" || docType === "Delivery Challan" || docType === "Packing Slip" || docType === "Business Letterhead";

  useEffect(() => {
    setDocDate((prev) => prev || new Date().toISOString().slice(0, 10));
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const p = JSON.parse(saved);
        if (p.sellerName) setSellerName(p.sellerName);
        if (p.sellerGstin) setSellerGstin(p.sellerGstin);
        if (p.sellerAddress) setSellerAddress(p.sellerAddress);
        if (p.bankDetails) setBankDetails(p.bankDetails);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const totals = useMemo(() => {
    let subtotal = 0;
    let totalTax = 0;
    for (const item of items) {
      const gross = Math.max(0, item.qty) * Math.max(0, item.rate);
      const taxable = gross * (1 - Math.min(100, Math.max(0, item.discountPct)) / 100);
      const tax = isNonTaxDoc ? 0 : (taxable * Math.max(0, item.taxPct)) / 100;
      subtotal += taxable;
      totalTax += tax;
    }
    return { subtotal, totalTax, grandTotal: subtotal + totalTax };
  }, [items, isNonTaxDoc]);

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ sellerName, sellerGstin, sellerAddress, bankDetails }));
      setDraftMsg("Business profile saved locally in this browser.");
    } catch {
      setDraftMsg("Could not save draft in browser storage.");
    }
  }

  function addItem() {
    setItems((prev) => [...prev, { description: `Item ${prev.length + 1}`, hsn: "", qty: 1, rate: 0, discountPct: 0, taxPct: 18 }]);
  }

  async function importItems(file: File) {
    const request = ++importRequest.current;
    setCsvStatus("");
    setPendingItems([]);
    if (file.size > MAX_INVOICE_CSV_BYTES) {
      setCsvStatus("Choose a CSV file up to 256 KB.");
      return;
    }
    try {
      const rows = importInvoiceItems(await file.text(), MAX_INVOICE_ITEMS);
      if (request === importRequest.current) setPendingItems(rows);
    } catch (error) {
      if (request === importRequest.current) {
        setCsvStatus(error instanceof Error ? error.message : "Could not read this CSV.");
      }
    }
  }

  function updateItem(idx: number, patch: Partial<LineItem>) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  }

  function removeItem(idx: number) {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  }

  async function generatePdf(download: boolean) {
    setPdfAction(download ? "download" : "preview");
    setPdfPreview(null);
    setPdfError("");
    try {
      await waitForToolPaint();
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      let page = pdf.addPage([595.28, 841.89]);
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      const safe = (s: string) => s.replace(/₹/g, "Rs. ").replace(/[\r\n]+/g, " ").replace(/[^\x20-\x7E]/g, " ");
      let y = 800;

      if (logoDataUrl.startsWith("data:image/png;base64,") || logoDataUrl.startsWith("data:image/jpeg;base64,")) {
        try {
          const bytes = Uint8Array.from(atob(logoDataUrl.split(",")[1]), (c) => c.charCodeAt(0));
          const img = logoDataUrl.includes("png") ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
          const scale = Math.min(80 / img.width, 40 / img.height);
          page.drawImage(img, { x: 40, y: y - img.height * scale + 12, width: img.width * scale, height: img.height * scale });
        } catch {
          // skip unreadable logo
        }
      }

      page.drawText(safe(docType.toUpperCase()), { x: 350, y, size: 14, font: bold, color: rgb(0.1, 0.2, 0.45) });
      y -= 24;
      page.drawText(safe(sellerName), { x: 40, y, size: 12, font: bold });
      page.drawText(safe(`Doc #: ${docNumber} | Date: ${docDate}`), { x: 350, y, size: 9, font });
      y -= 14;
      if (sellerGstin) {
        page.drawText(safe(`GSTIN: ${sellerGstin}`), { x: 40, y, size: 9, font });
        y -= 12;
      }
      page.drawText(safe(sellerAddress), { x: 40, y, size: 9, font });
      if (dueDate) page.drawText(safe(`Due: ${dueDate}`), { x: 350, y, size: 9, font });
      y -= 24;

      page.drawText(safe(`Bill / Ship To: ${buyerName}`), { x: 40, y, size: 10, font: bold });
      y -= 13;
      if (buyerGstin) {
        page.drawText(safe(`Buyer GSTIN: ${buyerGstin}`), { x: 40, y, size: 9, font });
        y -= 12;
      }
      page.drawText(safe(buyerAddress), { x: 40, y, size: 9, font });
      y -= 24;

      if (docType !== "Business Letterhead") {
        page.drawRectangle({ x: 40, y: y - 4, width: 515, height: 18, color: rgb(0.93, 0.94, 0.97) });
        page.drawText("Description", { x: 45, y: y + 1, size: 9, font: bold });
        page.drawText("HSN/SAC", { x: 255, y: y + 1, size: 9, font: bold });
        page.drawText("Qty", { x: 325, y: y + 1, size: 9, font: bold });
        page.drawText("Rate", { x: 365, y: y + 1, size: 9, font: bold });
        page.drawText("Tax%", { x: 430, y: y + 1, size: 9, font: bold });
        page.drawText("Amount", { x: 480, y: y + 1, size: 9, font: bold });
        y -= 20;

        for (const item of items) {
          if (y < 140) {
            page = pdf.addPage([595.28, 841.89]);
            y = 790;
          }
          const taxable = Math.max(0, item.qty) * Math.max(0, item.rate) * (1 - item.discountPct / 100);
          const lineTotal = taxable + (isNonTaxDoc ? 0 : (taxable * item.taxPct) / 100);
          page.drawText(safe(item.description.slice(0, 38)), { x: 45, y, size: 9, font });
          page.drawText(safe(item.hsn.slice(0, 10)), { x: 255, y, size: 9, font });
          page.drawText(String(item.qty), { x: 325, y, size: 9, font });
          page.drawText(item.rate.toFixed(2), { x: 365, y, size: 9, font });
          page.drawText(isNonTaxDoc ? "0%" : `${item.taxPct}%`, { x: 430, y, size: 9, font });
          page.drawText(lineTotal.toFixed(2), { x: 480, y, size: 9, font });
          y -= 16;
        }

        y -= 12;
        page.drawText(`Subtotal (Taxable): INR ${totals.subtotal.toFixed(2)}`, { x: 340, y, size: 10, font });
        y -= 14;
        if (!isNonTaxDoc) {
          if (supplyMode === "intra") {
            page.drawText(`CGST: INR ${(totals.totalTax / 2).toFixed(2)} | SGST: INR ${(totals.totalTax / 2).toFixed(2)}`, { x: 340, y, size: 9, font });
          } else {
            page.drawText(`IGST: INR ${totals.totalTax.toFixed(2)}`, { x: 340, y, size: 9, font });
          }
          y -= 16;
        }
        page.drawText(`Grand Total: INR ${totals.grandTotal.toFixed(2)}`, { x: 340, y, size: 12, font: bold });
        y -= 28;
      }

      if (bankDetails) {
        page.drawText(safe(`Bank Details: ${bankDetails}`), { x: 40, y, size: 8.5, font });
        y -= 14;
      }
      if (terms) {
        page.drawText(safe(`Terms: ${terms}`), { x: 40, y, size: 8.5, font });
        y -= 14;
      }
      if (notes) {
        page.drawText(safe(`Notes: ${notes}`), { x: 40, y, size: 8.5, font });
      }

      const bytes = new Uint8Array(await pdf.save({ useObjectStreams: false }));
      const blob = new Blob([bytes], { type: "application/pdf" });
      if (!download) {
        setPdfPreview(blob);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${docNumber.toLowerCase().replace(/[^a-z0-9-]+/g, "-") || "document"}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setPdfError("Could not create the PDF. Check the document details and try again.");
    } finally {
      setPdfAction(null);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-6 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1.5 text-sm font-medium">
            <span>Document type</span>
            <div className="relative">
              <GlassSelect aria-label="Document type" value={docType} onChange={(e) => setDocType(e.target.value)} className="h-10 w-full text-sm">
                {DOC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </GlassSelect>
            </div>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            <span>Document #</span>
            <div className="relative">
              <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input className="pl-9" value={docNumber} onChange={(e) => setDocNumber(e.target.value)} />
            </div>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            <span>Date</span>
            <Input type="date" value={docDate} onChange={(e) => setDocDate(e.target.value)} />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 rounded-lg border p-3.5">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold">
              <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Your business details</span>
            </p>
            <Input placeholder="Business Name" value={sellerName} onChange={(e) => setSellerName(e.target.value)} />
            <Input placeholder="GSTIN (optional)" value={sellerGstin} onChange={(e) => setSellerGstin(e.target.value)} />
            <Input placeholder="Address" value={sellerAddress} onChange={(e) => setSellerAddress(e.target.value)} />
            <label className="block text-xs text-muted-foreground">
              <span>Optional PNG/JPG logo</span>
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="mt-1 block w-full text-xs"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setLogoDataUrl(String(reader.result || ""));
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </div>
          <div className="space-y-3 rounded-lg border p-3.5">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold">
              <User className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Customer / Recipient details</span>
            </p>
            <Input placeholder="Customer Name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} />
            <Input placeholder="Customer GSTIN (optional)" value={buyerGstin} onChange={(e) => setBuyerGstin(e.target.value)} />
            <Input placeholder="Customer Address" value={buyerAddress} onChange={(e) => setBuyerAddress(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1 text-xs">
                <span>Due Date</span>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </label>
              <label className="space-y-1 text-xs">
                <span>GST Supply Type</span>
                <div className="relative">
                  <GlassSelect value={supplyMode} onChange={(e) => setSupplyMode(e.target.value as "intra" | "inter")} className="h-10 w-full pr-7 text-xs">
                    <option value="intra">Intra-State (CGST + SGST)</option>
                    <option value="inter">Inter-State (IGST)</option>
                  </GlassSelect>
                </div>
              </label>
            </div>
          </div>
        </div>

        {docType !== "Business Letterhead" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Line items</p>
              <Button type="button" size="sm" variant="outline" onClick={addItem} disabled={items.length >= MAX_INVOICE_ITEMS}>Add item</Button>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <label className="grid gap-1 text-sm">
                <span>Add line items from CSV</span>
                <Input type="file" accept=".csv,text/csv" onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (file) void importItems(file);
                }} />
              </label>
              <a
                href={`data:text/csv;charset=utf-8,${encodeURIComponent(INVOICE_CSV_TEMPLATE)}`}
                download="invoice-line-items.csv"
                className="text-sm text-primary underline"
              >
                Download CSV template
              </a>
            </div>
            {pendingItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" disabled={items.length + pendingItems.length > MAX_INVOICE_ITEMS}
                  onClick={() => {
                    setItems((current) => [...current, ...pendingItems]);
                    setCsvStatus(`Added ${pendingItems.length} line item(s). Review the totals before exporting.`);
                    setPendingItems([]);
                  }}>
                  Add {pendingItems.length} CSV line item(s)
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setPendingItems([])}>Discard</Button>
                {items.length + pendingItems.length > MAX_INVOICE_ITEMS && (
                  <p className="text-sm text-muted-foreground">An invoice can have up to {MAX_INVOICE_ITEMS} line items.</p>
                )}
              </div>
            )}
            {csvStatus && <p role="status" className="text-sm text-muted-foreground">{csvStatus}</p>}
            {items.map((item, idx) => (
              <div key={idx} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[2fr_1fr_0.7fr_1fr_0.7fr_0.7fr_auto]">
                <Input placeholder="Description" value={item.description} onChange={(e) => updateItem(idx, { description: e.target.value })} />
                <Input placeholder="HSN/SAC" value={item.hsn} onChange={(e) => updateItem(idx, { hsn: e.target.value })} />
                <Input type="number" min="0" placeholder="Qty" value={item.qty} onChange={(e) => updateItem(idx, { qty: Number(e.target.value) })} />
                <Input type="number" min="0" placeholder="Rate" value={item.rate} onChange={(e) => updateItem(idx, { rate: Number(e.target.value) })} />
                <Input type="number" min="0" max="100" placeholder="Disc%" value={item.discountPct} onChange={(e) => updateItem(idx, { discountPct: Number(e.target.value) })} />
                <Input type="number" min="0" max="28" disabled={isNonTaxDoc} placeholder="GST%" value={item.taxPct} onChange={(e) => updateItem(idx, { taxPct: Number(e.target.value) })} />
                <Button type="button" variant="ghost" size="sm" onClick={() => removeItem(idx)}>×</Button>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <Input placeholder="Bank Details" value={bankDetails} onChange={(e) => setBankDetails(e.target.value)} />
          <Input placeholder="Payment Terms" value={terms} onChange={(e) => setTerms(e.target.value)} />
          <Input placeholder="Custom Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-muted/20 p-4">
          <div className="space-y-1 text-sm">
            <p>Subtotal: <strong>{formatInr(totals.subtotal, 2)}</strong></p>
            {!isNonTaxDoc && (
              <p className="text-muted-foreground">
                {supplyMode === "intra"
                  ? `CGST ${formatInr(totals.totalTax / 2, 2)} + SGST ${formatInr(totals.totalTax / 2, 2)}`
                  : `IGST ${formatInr(totals.totalTax, 2)}`}
              </p>
            )}
            <p className="text-lg font-bold">Grand Total: {formatInr(totals.grandTotal, 2)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={saveDraft}>Save profile locally</Button>
            <Button type="button" variant="outline" onClick={() => window.print()}>Print view</Button>
            <Button type="button" variant="outline" onClick={() => void generatePdf(false)} disabled={pdfAction !== null} loading={pdfAction === "preview"}>Preview PDF</Button>
            <Button type="button" onClick={() => void generatePdf(true)} disabled={pdfAction !== null} loading={pdfAction === "download"}>{pdfAction === "download" ? "Building PDF..." : "Download PDF"}</Button>
          </div>
        </div>
        {pdfPreview && <DocumentPreview blob={pdfPreview} result />}
        {pdfError && <p role="alert" className="text-sm text-destructive">{pdfError}</p>}
        {draftMsg && <p className="text-xs text-muted-foreground">{draftMsg}</p>}
      </CardContent>
    </Card>
  );
}
