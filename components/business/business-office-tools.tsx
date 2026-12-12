"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpenCheck, Check, Copy, Download, Plus, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { numberToIndianWords } from "@/lib/tools/india-tools";
import { parseCsvMatrix } from "@/lib/tools/seller-payout";

function fmtInr(n: number) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export function SalaryAndRentReceiptTool() {
  const [mode, setMode] = useState<"salary" | "rent">("salary");

  // Salary slip state
  const [company, setCompany] = useState("Acme Solutions India Pvt Ltd");
  const [empName, setEmpName] = useState("Ananya Verma");
  const [empId, setEmpId] = useState("EMP-104");
  const [month, setMonth] = useState("November 2026");
  const [basic, setBasic] = useState(40000);
  const [hra, setHra] = useState(20000);
  const [special, setSpecial] = useState(15000);
  const [pf, setPf] = useState(1800);
  const [pt, setPt] = useState(200);
  const [tds, setTds] = useState(3500);

  const grossPay = basic + hra + special;
  const totalDed = pf + pt + tds;
  const netPay = Math.max(0, grossPay - totalDed);

  // Rent receipt state
  const [tenant, setTenant] = useState("Ananya Verma");
  const [landlord, setLandlord] = useState("Ramesh Kulkarni");
  const [landlordPan, setLandlordPan] = useState("");
  const [address, setAddress] = useState("Flat 402, Green Residency, Pune 411001");
  const [rentAmount, setRentAmount] = useState(22000);
  const [period, setPeriod] = useState("01 Nov 2026 to 30 Nov 2026");

  return (
    <Card>
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap gap-2 border-b pb-3">
          <Button type="button" size="sm" variant={mode === "salary" ? "default" : "outline"} onClick={() => setMode("salary")}>
            Salary Slip Generator
          </Button>
          <Button type="button" size="sm" variant={mode === "rent" ? "default" : "outline"} onClick={() => setMode("rent")}>
            HRA Rent Receipt Generator
          </Button>
        </div>

        {mode === "salary" ? (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-xs font-medium space-y-1"><span>Company Name</span><Input value={company} onChange={(e) => setCompany(e.target.value)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Employee Name</span><Input value={empName} onChange={(e) => setEmpName(e.target.value)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Employee ID / Month</span><Input value={`${empId} · ${month}`} onChange={(e) => { const [id, m] = e.target.value.split("·"); setEmpId((id || "").trim()); if (m) setMonth(m.trim()); }} /></label>
              <label className="text-xs font-medium space-y-1"><span>Basic Pay (₹)</span><Input type="number" value={basic} onChange={(e) => setBasic(Number(e.target.value) || 0)} /></label>
              <label className="text-xs font-medium space-y-1"><span>HRA (₹)</span><Input type="number" value={hra} onChange={(e) => setHra(Number(e.target.value) || 0)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Special Allowance (₹)</span><Input type="number" value={special} onChange={(e) => setSpecial(Number(e.target.value) || 0)} /></label>
              <label className="text-xs font-medium space-y-1"><span>EPF Deduction (₹)</span><Input type="number" value={pf} onChange={(e) => setPf(Number(e.target.value) || 0)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Professional Tax (₹)</span><Input type="number" value={pt} onChange={(e) => setPt(Number(e.target.value) || 0)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Income Tax / TDS (₹)</span><Input type="number" value={tds} onChange={(e) => setTds(Number(e.target.value) || 0)} /></label>
            </div>

            <div className="rounded-xl border bg-background p-5 space-y-3 text-sm print:border-black">
              <div className="flex flex-wrap justify-between border-b pb-2">
                <div>
                  <p className="font-bold text-base">{company}</p>
                  <p className="text-xs text-muted-foreground">Payslip for {month}</p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-semibold">{empName}</p>
                  <p className="text-muted-foreground">ID: {empId}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <div className="space-y-1">
                  <p className="font-semibold">Earnings</p>
                  <p className="flex justify-between"><span>Basic</span><span>{fmtInr(basic)}</span></p>
                  <p className="flex justify-between"><span>HRA</span><span>{fmtInr(hra)}</span></p>
                  <p className="flex justify-between"><span>Special Allowance</span><span>{fmtInr(special)}</span></p>
                  <p className="flex justify-between border-t pt-1 font-semibold"><span>Gross Earnings</span><span>{fmtInr(grossPay)}</span></p>
                </div>
                <div className="space-y-1">
                  <p className="font-semibold">Deductions</p>
                  <p className="flex justify-between"><span>EPF</span><span>{fmtInr(pf)}</span></p>
                  <p className="flex justify-between"><span>Professional Tax</span><span>{fmtInr(pt)}</span></p>
                  <p className="flex justify-between"><span>TDS</span><span>{fmtInr(tds)}</span></p>
                  <p className="flex justify-between border-t pt-1 font-semibold"><span>Total Deductions</span><span>{fmtInr(totalDed)}</span></p>
                </div>
              </div>
              <div className="rounded-lg bg-muted/30 p-3">
                <p className="font-bold">Net Payable: {fmtInr(netPay)}</p>
                <p className="text-xs text-muted-foreground">{numberToIndianWords(netPay)} Rupees Only</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium space-y-1"><span>Tenant Name</span><Input value={tenant} onChange={(e) => setTenant(e.target.value)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Landlord Name</span><Input value={landlord} onChange={(e) => setLandlord(e.target.value)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Rent Amount (₹)</span><Input type="number" value={rentAmount} onChange={(e) => setRentAmount(Number(e.target.value) || 0)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Period</span><Input value={period} onChange={(e) => setPeriod(e.target.value)} /></label>
              <label className="text-xs font-medium space-y-1"><span>Landlord PAN (optional, needed if annual rent &gt; ₹1L)</span><Input value={landlordPan} onChange={(e) => setLandlordPan(e.target.value.toUpperCase())} placeholder="ABCDE1234F" /></label>
              <label className="text-xs font-medium space-y-1"><span>Rented Property Address</span><Input value={address} onChange={(e) => setAddress(e.target.value)} /></label>
            </div>
            <div className="rounded-xl border bg-background p-5 space-y-2 text-sm">
              <p className="font-bold text-base">RENT RECEIPT (HRA Proof)</p>
              <p>
                Received sum of <strong>{fmtInr(rentAmount)}</strong> ({numberToIndianWords(rentAmount)} Rupees Only) from{" "}
                <strong>{tenant}</strong> towards rent of property situated at <strong>{address}</strong> for the period{" "}
                <strong>{period}</strong>.
              </p>
              <div className="flex flex-wrap justify-between pt-4 text-xs text-muted-foreground">
                <span>Landlord: <strong className="text-foreground">{landlord}</strong>{landlordPan ? ` (PAN: ${landlordPan})` : ""}</span>
                <span>Signature of Landlord: ___________________</span>
              </div>
            </div>
          </div>
        )}

        <Button
          type="button"
          onClick={() => {
            trackToolEvent("tool_completed", { tool_slug: "salary-rent-receipt", module_hub: "business" });
            window.print();
          }}
          className="gap-1.5"
        >
          <Printer className="h-4 w-4" /> Print / Save as PDF
        </Button>
      </CardContent>
    </Card>
  );
}

type KhataTx = { id: string; customer: string; kind: "gave" | "got"; amount: number; note: string; at: string };
const KHATA_KEY = "cv_digital_khata_v1";

export function DigitalKhataTool() {
  const [txs, setTxs] = useState<KhataTx[]>([]);
  const [customer, setCustomer] = useState("");
  const [kind, setKind] = useState<"gave" | "got">("gave");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const loaded = useRef(false);

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "digital-khata-ledger", module_hub: "business" });
    try {
      const raw = localStorage.getItem(KHATA_KEY);
      if (raw) setTxs(JSON.parse(raw) as KhataTx[]);
    } catch {
      // ignore
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(KHATA_KEY, JSON.stringify(txs));
    } catch {
      // ignore
    }
  }, [txs]);

  const balances = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of txs) {
      const prev = map.get(tx.customer) ?? 0;
      map.set(tx.customer, prev + (tx.kind === "gave" ? tx.amount : -tx.amount));
    }
    return [...map.entries()].map(([name, net]) => ({ name, net }));
  }, [txs]);

  const totalReceivable = balances.filter((b) => b.net > 0).reduce((s, b) => s + b.net, 0);
  const totalPayable = balances.filter((b) => b.net < 0).reduce((s, b) => s + Math.abs(b.net), 0);

  function addEntry(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!customer.trim() || !Number.isFinite(amt) || amt <= 0) return;
    setTxs((prev) => [
      { id: Date.now().toString(36), customer: customer.trim(), kind, amount: amt, note: note.trim(), at: new Date().toISOString().slice(0, 10) },
      ...prev,
    ]);
    setAmount("");
    setNote("");
    trackToolEvent("tool_completed", { tool_slug: "digital-khata-ledger", module_hub: "business" });
  }

  function exportCsv() {
    const rows = [["Date", "Customer", "Type", "Amount (INR)", "Note"], ...txs.map((t) => [t.at, t.customer, t.kind === "gave" ? "Credit Given" : "Payment Received", String(t.amount), t.note])];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "contentverse-khata-ledger.csv";
    a.click();
    URL.revokeObjectURL(url);
    trackToolEvent("file_downloaded", { tool_slug: "digital-khata-ledger", module_hub: "business", format: "csv" });
  }

  return (
    <Card>
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
            <p className="text-xs text-muted-foreground">You Will Get (Receivable)</p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{fmtInr(totalReceivable)}</p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
            <p className="text-xs text-muted-foreground">You Will Give (Advance / Payable)</p>
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400">{fmtInr(totalPayable)}</p>
          </div>
        </div>

        <form onSubmit={addEntry} className="grid gap-2 sm:grid-cols-5">
          <Input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Customer name" required />
          <GlassSelect value={kind} onChange={(e) => setKind(e.target.value as "gave" | "got")} className="h-10 px-2 text-sm">
            <option value="gave">Gave (Udhar / Credit)</option>
            <option value="got">Got (Payment)</option>
          </GlassSelect>
          <Input type="number" min="1" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount ₹" required />
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Bill / note (optional)" />
          <Button type="submit" className="gap-1"><Plus className="h-4 w-4" /> Save Entry</Button>
        </form>

        {balances.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <BookOpenCheck className="h-3.5 w-3.5" /> Customer Balances
              </p>
              <Button type="button" size="sm" variant="outline" onClick={exportCsv}>
                <Download className="mr-1.5 h-3.5 w-3.5" /> Export CSV
              </Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {balances.map((b) => (
                <div key={b.name} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                  <span className="font-medium">{b.name}</span>
                  <span className={b.net >= 0 ? "font-bold text-emerald-600" : "font-bold text-amber-600"}>
                    {b.net >= 0 ? `Get ${fmtInr(b.net)}` : `Give ${fmtInr(Math.abs(b.net))}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {txs.length > 0 && (
          <ul className="max-h-60 space-y-1.5 overflow-auto text-xs">
            {txs.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2 rounded border px-3 py-1.5">
                <span>{t.at} · <strong>{t.customer}</strong> ({t.kind === "gave" ? "Gave" : "Got"}) {t.note ? `— ${t.note}` : ""}</span>
                <div className="flex items-center gap-2">
                  <strong>{fmtInr(t.amount)}</strong>
                  <button type="button" onClick={() => setTxs((prev) => prev.filter((x) => x.id !== t.id))} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function SpreadsheetCsvCleanerTool() {
  const [csvA, setCsvA] = useState("sku,name,price\nSKU-1,Cotton Kurta,599\nSKU-1,Cotton Kurta,599\nSKU-2,Silk Saree,1299");
  const [csvB, setCsvB] = useState("");
  const [dedupe, setDedupe] = useState(true);
  const [trimCells, setTrimCells] = useState(true);

  const cleanedCsv = useMemo(() => {
    const matA = parseCsvMatrix(csvA);
    const matB = csvB.trim() ? parseCsvMatrix(csvB) : [];
    const header = matA[0] ?? [];
    const body = [...matA.slice(1), ...(matB.length > 1 ? matB.slice(1) : matB)];
    const seen = new Set<string>();
    const out: string[][] = header.length ? [header] : [];

    for (const row of body) {
      const normalized = trimCells ? row.map((c) => c.replace(/\s+/g, " ").trim()) : row;
      if (!normalized.some((c) => c.length > 0)) continue;
      const key = normalized.join("\u0001");
      if (dedupe && seen.has(key)) continue;
      seen.add(key);
      out.push(normalized);
    }
    return out.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
  }, [csvA, csvB, dedupe, trimCells]);

  function downloadCsv() {
    const blob = new Blob([cleanedCsv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cleaned-merged-sheet.csv";
    a.click();
    URL.revokeObjectURL(url);
    trackToolEvent("file_downloaded", { tool_slug: "spreadsheet-csv-cleaner", module_hub: "business", format: "csv" });
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-xs font-medium space-y-1">
            <span>Primary CSV / Spreadsheet Data</span>
            <Textarea rows={7} value={csvA} onChange={(e) => setCsvA(e.target.value)} className="font-mono text-xs" />
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Second CSV to Merge (optional)</span>
            <Textarea rows={7} value={csvB} onChange={(e) => setCsvB(e.target.value)} placeholder="Optional second CSV with matching columns…" className="font-mono text-xs" />
          </label>
        </div>
        <div className="flex flex-wrap gap-4 text-xs">
          <label className="flex items-center gap-2"><input type="checkbox" checked={dedupe} onChange={(e) => setDedupe(e.target.checked)} /> Remove duplicate rows</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={trimCells} onChange={(e) => setTrimCells(e.target.checked)} /> Trim extra spaces &amp; blank rows</label>
        </div>
        <Textarea rows={7} value={cleanedCsv} readOnly className="font-mono text-xs" aria-label="Cleaned CSV output" />
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={downloadCsv}><Download className="mr-1.5 h-4 w-4" /> Download Cleaned CSV</Button>
          <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(cleanedCsv)}>Copy CSV</Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function EmailSignatureChequeTool() {
  const [fullName, setFullName] = useState("Priya Nair");
  const [role, setRole] = useState("Operations Manager");
  const [company, setCompany] = useState("ContentVerse Partners");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [email, setEmail] = useState("priya@example.com");
  const [payee, setPayee] = useState("Apex Traders Pvt Ltd");
  const [chequeAmount, setChequeAmount] = useState(48500);
  const [copied, setCopied] = useState(false);

  const htmlSig = `<table style="font-family:Arial,sans-serif;font-size:13px;color:#222"><tr><td><strong>${fullName}</strong><br/>${role} · ${company}<br/>Tel: ${phone} · <a href="mailto:${email}">${email}</a></td></tr></table>`;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <h2 className="font-semibold">Email Signature Generator</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" />
            <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Job title" />
            <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" />
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" />
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="sm:col-span-2" />
          </div>
          <div className="rounded-lg border bg-white p-4 text-sm text-black">
            <p className="font-bold">{fullName}</p>
            <p className="text-xs text-neutral-600">{role} · {company}</p>
            <p className="text-xs text-neutral-600">Tel: {phone} · {email}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(htmlSig);
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
              trackToolEvent("tool_completed", { tool_slug: "email-signature-cheque", module_hub: "business" });
            }}
          >
            {copied ? <Check className="mr-1.5 h-4 w-4" /> : <Copy className="mr-1.5 h-4 w-4" />}
            {copied ? "HTML Signature Copied" : "Copy HTML Signature"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <h2 className="font-semibold">Indian Cheque Amount Formatter</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input value={payee} onChange={(e) => setPayee(e.target.value)} placeholder="Payee name" />
            <Input type="number" min="1" value={chequeAmount} onChange={(e) => setChequeAmount(Number(e.target.value) || 0)} placeholder="Amount ₹" />
          </div>
          <div className="rounded-xl border border-dashed bg-muted/20 p-4 text-xs space-y-2">
            <p className="flex justify-between"><span>PAY: <strong>{payee}</strong></span><span>OR BEARER / A/C PAYEE</span></p>
            <p>RUPEES: <strong>{numberToIndianWords(chequeAmount)} Only</strong></p>
            <p className="text-right font-mono text-base font-bold">₹ {chequeAmount.toLocaleString("en-IN")}/-</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
