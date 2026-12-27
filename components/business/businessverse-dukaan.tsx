"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import { requestToolDownload } from "@/lib/tools/download-client";
import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Banknote,
  BookOpenCheck,
  Download,
  FileSpreadsheet,
  Plus,
  Printer,
  QrCode,
  Share2,
  Store,
  Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { numberToIndianWords } from "@/lib/tools/india-tools";
import { UpiQrMaker } from "@/app/tools/business/upi-qr-maker";
import { DigitalKhataTool } from "@/components/business/business-office-tools";

type TabId = "dukaan" | "cash" | "poster" | "upi" | "khata";

const DENOMINATIONS = [2000, 500, 200, 100, 50, 20, 10, 5, 2, 1] as const;

type DukaanSale = { id: string; date: string; customer: string; item: string; amount: number; paid: boolean };
type DukaanExpense = { id: string; date: string; title: string; amount: number };
type DukaanProduct = { id: string; name: string; unit: string; price: number };
type DukaanCustomer = { id: string; name: string; phone: string; gstin: string };

const DUKAAN_STORAGE = "cv_businessverse_dukaan_v1";

export function BusinessVerseDukaan() {
  const [tab, setTab] = useState<TabId>("dukaan");

  // 1. Digital Dukaan State
  const [shopName, setShopName] = useState("Shree Ganesh General Store");
  const [sales, setSales] = useState<DukaanSale[]>([]);
  const [expenses, setExpenses] = useState<DukaanExpense[]>([]);
  const [products, setProducts] = useState<DukaanProduct[]>([
    { id: "p1", name: "Basmati Rice", unit: "5 kg", price: 540 },
    { id: "p2", name: "Mustard Oil", unit: "1 L", price: 165 },
  ]);
  const [customers, setCustomers] = useState<DukaanCustomer[]>([]);
  const [custForm, setCustForm] = useState({ name: "", phone: "", gstin: "" });
  const [saleForm, setSaleForm] = useState({ customer: "Walk-in", item: "", amount: "", paid: true });
  const [expForm, setExpForm] = useState({ title: "", amount: "" });
  const [prodForm, setProdForm] = useState({ name: "", unit: "1 pc", price: "" });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DUKAAN_STORAGE);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          shopName?: string;
          sales?: DukaanSale[];
          expenses?: DukaanExpense[];
          products?: DukaanProduct[];
          customers?: DukaanCustomer[];
        };
        if (parsed.shopName) setShopName(parsed.shopName);
        if (Array.isArray(parsed.sales)) setSales(parsed.sales);
        if (Array.isArray(parsed.expenses)) setExpenses(parsed.expenses);
        if (Array.isArray(parsed.products) && parsed.products.length) setProducts(parsed.products);
        if (Array.isArray(parsed.customers)) setCustomers(parsed.customers);
      }
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(DUKAAN_STORAGE, JSON.stringify({ shopName, sales, expenses, products, customers }));
    } catch {
      // ignore
    }
  }, [loaded, shopName, sales, expenses, products, customers]);

  const totalSales = useMemo(() => sales.reduce((s, r) => s + r.amount, 0), [sales]);
  const totalOutstanding = useMemo(() => sales.filter((r) => !r.paid).reduce((s, r) => s + r.amount, 0), [sales]);
  const totalExpenses = useMemo(() => expenses.reduce((s, r) => s + r.amount, 0), [expenses]);
  const netProfit = totalSales - totalExpenses;

  const monthlySummary = useMemo(() => {
    const map = new Map<string, { sales: number; expenses: number }>();
    for (const s of sales) {
      const m = s.date.slice(0, 7);
      const cur = map.get(m) ?? { sales: 0, expenses: 0 };
      cur.sales += s.amount;
      map.set(m, cur);
    }
    for (const ex of expenses) {
      const m = ex.date.slice(0, 7);
      const cur = map.get(m) ?? { sales: 0, expenses: 0 };
      cur.expenses += ex.amount;
      map.set(m, cur);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [sales, expenses]);

  function addSale(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(saleForm.amount);
    if (!saleForm.item.trim() || !Number.isFinite(amt) || amt <= 0) return;
    setSales((prev) => [
      {
        id: Date.now().toString(36),
        date: new Date().toISOString().slice(0, 10),
        customer: saleForm.customer.trim() || "Walk-in",
        item: saleForm.item.trim(),
        amount: amt,
        paid: saleForm.paid,
      },
      ...prev,
    ]);
    setSaleForm({ customer: "Walk-in", item: "", amount: "", paid: true });
    trackToolEvent("tool_completed", { tool_slug: "digital-dukaan-sale", module_hub: "businessverse" });
  }

  function addExpense(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(expForm.amount);
    if (!expForm.title.trim() || !Number.isFinite(amt) || amt <= 0) return;
    setExpenses((prev) => [
      { id: Date.now().toString(36), date: new Date().toISOString().slice(0, 10), title: expForm.title.trim(), amount: amt },
      ...prev,
    ]);
    setExpForm({ title: "", amount: "" });
  }

  function addProduct(e: React.FormEvent) {
    e.preventDefault();
    const price = Number(prodForm.price);
    if (!prodForm.name.trim() || !Number.isFinite(price) || price <= 0) return;
    setProducts((prev) => [...prev, { id: Date.now().toString(36), name: prodForm.name.trim(), unit: prodForm.unit.trim() || "1 pc", price }]);
    setProdForm({ name: "", unit: "1 pc", price: "" });
  }

  function exportDukaanCsv() {
    const rows = [
      ["Type", "Date", "Party/Title", "Item", "Amount (INR)", "Status"],
      ...sales.map((s) => ["Sale", s.date, s.customer, s.item, String(s.amount), s.paid ? "Paid" : "Due"]),
      ...expenses.map((x) => ["Expense", x.date, x.title, "-", String(x.amount), "Paid"]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    void requestToolDownload(blob, "digital-dukaan-report.csv");
  }

  // 2. Cash Denomination Calculator
  const [counts, setCounts] = useState<Record<number, number>>({ 500: 12, 200: 5, 100: 15, 50: 8, 20: 10, 10: 10 });
  const cashTotal = DENOMINATIONS.reduce((sum, d) => sum + d * (counts[d] || 0), 0);
  const totalNotes = DENOMINATIONS.reduce((sum, d) => sum + (counts[d] || 0), 0);

  // 3. Shop Poster & Price List
  const [posterHeading, setPosterHeading] = useState("Special Festival Savings!");
  const [posterOffer, setPosterOffer] = useState("Flat 10% OFF on Monthly Ration & Groceries · UPI Accepted");
  const [posterContact, setPosterContact] = useState("Visit Today · Open 8 AM – 9:30 PM");

  return (
    <div className="space-y-6">
      <nav aria-label="BusinessVerse workspace tools" className="flex flex-wrap gap-2">
        {(
          [
            ["dukaan", "Digital Dukaan (Sales, Expenses & P&L)"],
            ["cash", "Cash Denomination Counter"],
            ["poster", "Shop Poster & Price List"],
            ["upi", "UPI QR Code (With Amount)"],
            ["khata", "Udhaar Khata Ledger"],
          ] as Array<[TabId, string]>
        ).map(([id, label]) => (
          <Button key={id} type="button" size="sm" variant={tab === id ? "default" : "outline"} onClick={() => setTab(id)}>
            {label}
          </Button>
        ))}
      </nav>

      {tab === "dukaan" && (
        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-4 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="text-xs font-medium space-y-1 flex-1 min-w-48">
                  <span>Shop / Business Name</span>
                  <Input value={shopName} onChange={(e) => setShopName(e.target.value)} />
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={exportDukaanCsv}>
                    <FileSpreadsheet className="mr-1.5 h-3.5 w-3.5" /> Export CSV
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`${shopName} Summary:\nSales: ₹${totalSales.toLocaleString("en-IN")}\nExpenses: ₹${totalExpenses.toLocaleString("en-IN")}\nNet Profit: ₹${netProfit.toLocaleString("en-IN")}\nPending Dues: ₹${totalOutstanding.toLocaleString("en-IN")}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Share2 className="mr-1.5 h-3.5 w-3.5" /> WhatsApp Summary
                    </a>
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 text-sm">
                <div className="rounded-xl border bg-emerald-500/5 p-3"><p className="text-xs text-muted-foreground">Total Sales</p><p className="text-xl font-bold text-emerald-600">₹{totalSales.toLocaleString("en-IN")}</p></div>
                <div className="rounded-xl border bg-amber-500/5 p-3"><p className="text-xs text-muted-foreground">Outstanding Dues</p><p className="text-xl font-bold text-amber-600">₹{totalOutstanding.toLocaleString("en-IN")}</p></div>
                <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">Business Expenses</p><p className="text-xl font-bold">₹{totalExpenses.toLocaleString("en-IN")}</p></div>
                <div className="rounded-xl border bg-primary/5 p-3"><p className="text-xs text-muted-foreground">Net P&amp;L Summary</p><p className="text-xl font-bold text-primary">₹{netProfit.toLocaleString("en-IN")}</p></div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Store className="h-4 w-4 text-primary" /> Daily Sales Tracker</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={addSale} className="grid gap-2 sm:grid-cols-2 text-xs">
                  <Input value={saleForm.customer} onChange={(e) => setSaleForm((s) => ({ ...s, customer: e.target.value }))} placeholder="Customer name" />
                  <Input value={saleForm.item} onChange={(e) => setSaleForm((s) => ({ ...s, item: e.target.value }))} placeholder="Item / Bill description" required />
                  <Input type="number" min="1" value={saleForm.amount} onChange={(e) => setSaleForm((s) => ({ ...s, amount: e.target.value }))} placeholder="Amount ₹" required />
                  <div className="flex items-center gap-2">
                    <GlassSelect value={saleForm.paid ? "paid" : "due"} onChange={(e) => setSaleForm((s) => ({ ...s, paid: e.target.value === "paid" }))} className="h-10 flex-1 px-2 text-xs">
                      <option value="paid">Paid</option>
                      <option value="due">Credit / Due</option>
                    </GlassSelect>
                    <Button type="submit" size="sm"><Plus className="h-4 w-4" /></Button>
                  </div>
                </form>
                <ul className="max-h-52 space-y-1.5 overflow-auto text-xs">
                  {sales.map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
                      <div>
                        <p className="font-medium">{s.customer} · {s.item}</p>
                        <p className="text-muted-foreground">{s.date} · {s.paid ? "Paid" : "Pending Due"}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={s.paid ? "secondary" : "destructive"}>₹{s.amount.toLocaleString("en-IN")}</Badge>
                        <button type="button" onClick={() => setSales((p) => p.filter((x) => x.id !== s.id))} aria-label="Delete sale">
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                        </button>
                      </div>
                    </li>
                  ))}
                  {sales.length === 0 && <p className="text-muted-foreground">No sales recorded yet. Entries stay saved in this browser.</p>}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Expense Tracker &amp; Product Price Catalog</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={addExpense} className="flex gap-2 text-xs">
                  <Input value={expForm.title} onChange={(e) => setExpForm((x) => ({ ...x, title: e.target.value }))} placeholder="Expense (e.g. Stock, Rent, Electricity)" required />
                  <Input type="number" min="1" value={expForm.amount} onChange={(e) => setExpForm((x) => ({ ...x, amount: e.target.value }))} placeholder="₹" className="w-28" required />
                  <Button type="submit" size="sm">Add</Button>
                </form>
                <ul className="max-h-28 space-y-1 overflow-auto text-xs">
                  {expenses.map((ex) => (
                    <li key={ex.id} className="flex justify-between rounded border px-2.5 py-1.5">
                      <span>{ex.date} · {ex.title}</span>
                      <strong>₹{ex.amount.toLocaleString("en-IN")}</strong>
                    </li>
                  ))}
                </ul>

                <div className="border-t pt-3 space-y-2">
                  <p className="text-xs font-semibold">Saved Product Catalog ({products.length})</p>
                  <form onSubmit={addProduct} className="grid grid-cols-4 gap-2 text-xs">
                    <Input value={prodForm.name} onChange={(e) => setProdForm((p) => ({ ...p, name: e.target.value }))} placeholder="Product" className="col-span-2" required />
                    <Input value={prodForm.unit} onChange={(e) => setProdForm((p) => ({ ...p, unit: e.target.value }))} placeholder="Unit" />
                    <div className="flex gap-1">
                      <Input type="number" min="1" value={prodForm.price} onChange={(e) => setProdForm((p) => ({ ...p, price: e.target.value }))} placeholder="₹" required />
                      <Button type="submit" size="sm">+</Button>
                    </div>
                  </form>
                </div>

                <div className="border-t pt-3 space-y-2">
                  <p className="text-xs font-semibold">Saved Customers ({customers.length})</p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!custForm.name.trim()) return;
                      setCustomers((prev) => [{ id: Date.now().toString(36), ...custForm }, ...prev]);
                      setCustForm({ name: "", phone: "", gstin: "" });
                    }}
                    className="grid grid-cols-3 gap-2 text-xs"
                  >
                    <Input value={custForm.name} onChange={(e) => setCustForm((c) => ({ ...c, name: e.target.value }))} placeholder="Customer name" required />
                    <Input value={custForm.phone} onChange={(e) => setCustForm((c) => ({ ...c, phone: e.target.value }))} placeholder="Phone" />
                    <div className="flex gap-1">
                      <Input value={custForm.gstin} onChange={(e) => setCustForm((c) => ({ ...c, gstin: e.target.value.toUpperCase() }))} placeholder="GSTIN" />
                      <Button type="submit" size="sm">+</Button>
                    </div>
                  </form>
                  {customers.length > 0 && (
                    <ul className="max-h-24 space-y-1 overflow-auto text-xs">
                      {customers.map((c) => (
                        <li key={c.id} className="flex justify-between rounded border px-2.5 py-1">
                          <span><strong>{c.name}</strong> {c.phone ? `· ${c.phone}` : ""}</span>
                          <span className="text-muted-foreground">{c.gstin || "B2C"}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {monthlySummary.length > 0 && (
                  <div className="border-t pt-3 space-y-1.5">
                    <p className="text-xs font-semibold">Monthly Sales &amp; P&amp;L Report</p>
                    <div className="space-y-1 text-xs">
                      {monthlySummary.map(([month, m]) => (
                        <div key={month} className="flex justify-between rounded border px-2.5 py-1">
                          <span className="font-medium">{month}</span>
                          <span>Sales ₹{m.sales.toLocaleString("en-IN")} · Net ₹{(m.sales - m.expenses).toLocaleString("en-IN")}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {tab === "cash" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Banknote className="h-5 w-5 text-primary" />
              Indian Cash Denomination Calculator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {DENOMINATIONS.map((d) => (
                <label key={d} className="rounded-lg border p-3 text-xs space-y-1.5">
                  <span className="flex justify-between font-semibold">
                    <span>₹{d}</span>
                    <span className="text-muted-foreground">= ₹{(d * (counts[d] || 0)).toLocaleString("en-IN")}</span>
                  </span>
                  <Input
                    type="number"
                    min="0"
                    value={counts[d] ?? 0}
                    onChange={(e) => setCounts((c) => ({ ...c, [d]: Math.max(0, Number(e.target.value) || 0) }))}
                  />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-primary/5 p-4">
              <div>
                <p className="text-xs text-muted-foreground">Total Notes &amp; Coins: {totalNotes}</p>
                <p className="text-2xl font-extrabold text-primary">₹{cashTotal.toLocaleString("en-IN")}</p>
                <p className="text-xs text-muted-foreground">{numberToIndianWords(cashTotal)} Rupees Only</p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => setCounts({})}>Reset Counts</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "poster" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              <span>Shop Poster &amp; Digital Price List Generator</span>
              <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
                <Printer className="mr-1.5 h-3.5 w-3.5" /> Print Poster / PDF
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3 text-xs print:hidden">
              <label className="space-y-1"><span>Shop Name</span><Input value={shopName} onChange={(e) => setShopName(e.target.value)} /></label>
              <label className="space-y-1"><span>Poster Headline</span><Input value={posterHeading} onChange={(e) => setPosterHeading(e.target.value)} /></label>
              <label className="space-y-1"><span>Offer / Footer Note</span><Input value={posterOffer} onChange={(e) => setPosterOffer(e.target.value)} /></label>
              <label className="space-y-1 sm:col-span-3"><span>Timings &amp; Contact</span><Input value={posterContact} onChange={(e) => setPosterContact(e.target.value)} /></label>
            </div>

            <div className="rounded-2xl border-2 border-primary/40 bg-white p-6 text-slate-900 space-y-4">
              <div className="text-center border-b pb-4 space-y-1">
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">{shopName}</p>
                <h3 className="text-2xl font-extrabold">{posterHeading}</h3>
                <p className="text-sm text-slate-600">{posterOffer}</p>
              </div>
              <div className="space-y-2 text-sm">
                <p className="font-bold text-xs uppercase tracking-wide text-slate-500">Today&apos;s Price List</p>
                {products.map((p) => (
                  <div key={p.id} className="flex justify-between border-b border-dashed pb-1.5">
                    <span>{p.name} ({p.unit})</span>
                    <strong className="font-bold">₹{p.price.toLocaleString("en-IN")}</strong>
                  </div>
                ))}
              </div>
              <p className="text-center text-xs text-slate-500 pt-2">{posterContact}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "upi" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <QrCode className="h-4 w-4 text-primary" />
            <span>Note: UPI QR codes encode payment details for convenience only and do not verify payment settlement.</span>
          </div>
          <UpiQrMaker />
        </div>
      )}

      {tab === "khata" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <BookOpenCheck className="h-4 w-4 text-primary" />
            <span>Udhaar Khata stores credit &amp; payment entries locally in your browser with instant CSV export.</span>
          </div>
          <DigitalKhataTool />
        </div>
      )}

      {/* Cross links to specialized invoice & business calculators */}
      <div className="flex flex-wrap gap-2 text-xs">
        <Link href="/tools/business/invoice-generator" className="rounded-full border px-3 py-1.5 font-medium hover:border-primary">
          <Download className="mr-1 inline h-3.5 w-3.5 text-primary" /> GST / Non-GST / Proforma / Quotation / PO / Challan Maker<InlineForwardArrow />
        </Link>
        <Link href="/tools/finance/reverse-gst" className="rounded-full border px-3 py-1.5 font-medium hover:border-primary">
          Reverse GST Calculator<InlineForwardArrow />
        </Link>
        <Link href="/tools/business/marketplace-seller-payout" className="rounded-full border px-3 py-1.5 font-medium hover:border-primary">
          Meesho / Amazon Payout Check<InlineForwardArrow />
        </Link>
      </div>
    </div>
  );
}
