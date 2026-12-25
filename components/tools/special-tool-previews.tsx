"use client";

import * as React from "react";
import QRCode from "qrcode";
import { Download, Printer, QrCode, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/tools/finance-rules";
import { requestToolDownload } from "@/lib/tools/download-client";

export function SpecialToolPreview({
  toolSlug,
  values,
}: {
  toolSlug: string;
  values: Record<string, string | number | boolean>;
}) {
  if (toolSlug === "upi-qr-payment-link-calc") {
    return <UpiStandeePreview values={values} />;
  }
  if (toolSlug === "hra-rent-receipt-generator") {
    return <HraReceiptPreview values={values} />;
  }
  return null;
}

function UpiStandeePreview({ values }: { values: Record<string, string | number | boolean> }) {
  const vpa = String(values.vpa || "myshop@okaxis").trim();
  const shopName = String(values.shopName || "Bharat Kirana Store").trim();
  const amount = Math.max(0, Number(values.amount) || 0);
  const note = String(values.note || "Order Payment").trim();

  const params = new URLSearchParams({ pa: vpa || "shop@upi", pn: shopName || "Merchant", cu: "INR" });
  if (amount > 0) params.set("am", amount.toFixed(2));
  if (note) params.set("tn", note);
  const upiUri = `upi://pay?${params.toString()}`;

  const [qrDataUrl, setQrDataUrl] = React.useState("");

  React.useEffect(() => {
    let active = true;
    QRCode.toDataURL(upiUri, {
      width: 320,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [upiUri]);

  async function downloadStandeePng() {
    if (!qrDataUrl) return;
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 900, 1200);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(50, 50, 800, 1100);

    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(50, 50, 800, 180);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(shopName.slice(0, 28), 450, 130);
    ctx.font = "24px sans-serif";
    ctx.fillText("SCAN & PAY WITH ANY UPI APP", 450, 185);

    const img = new Image();
    img.src = qrDataUrl;
    await new Promise<void>((res) => {
      img.onload = () => res();
      img.onerror = () => res();
    });
    ctx.drawImage(img, 200, 280, 500, 500);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(`UPI ID: ${vpa}`, 450, 850);
    if (amount > 0) {
      ctx.fillStyle = "#059669";
      ctx.font = "bold 42px sans-serif";
      ctx.fillText(`Amount: ${formatInr(amount)}`, 450, 920);
    }
    ctx.fillStyle = "#64748b";
    ctx.font = "22px sans-serif";
    ctx.fillText("GPay · PhonePe · Paytm · BHIM · Amazon Pay", 450, 1020);
    ctx.fillText("Powered by ContentVerse.co.in", 450, 1090);

    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
    if (blob) {
      await requestToolDownload(blob, `${shopName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-upi-standee.png`);
    }
  }

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <p className="inline-flex items-center gap-2 text-sm font-semibold">
          <QrCode className="h-4 w-4 text-primary" />
          Live Scannable Shopkeeper UPI Standee
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={downloadStandeePng} disabled={!qrDataUrl} className="gap-1.5">
            <Download className="h-3.5 w-3.5" /> Download Standee PNG
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => window.print()} className="gap-1.5">
            <Printer className="h-3.5 w-3.5" /> Print A4 Standee
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-sm overflow-hidden rounded-2xl border-2 border-primary/30 bg-white text-slate-900 shadow-md">
        <div className="bg-primary px-4 py-4 text-center text-primary-foreground">
          <p className="text-lg font-bold leading-tight">{shopName || "Your Shop Name"}</p>
          <p className="mt-0.5 text-[11px] font-medium tracking-wider opacity-90">SCAN &amp; PAY WITH ANY UPI APP</p>
        </div>
        <div className="flex flex-col items-center space-y-2 p-5">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrDataUrl} alt={`UPI QR for ${vpa}`} className="h-52 w-52 rounded-lg border p-1" />
          ) : (
            <div className="h-52 w-52 animate-pulse rounded-lg bg-slate-100" />
          )}
          <p className="text-sm font-bold text-slate-800">UPI ID: {vpa}</p>
          {amount > 0 && <p className="text-base font-extrabold text-emerald-700">Amount: {formatInr(amount)}</p>}
          <p className="text-[11px] text-slate-500">GPay · PhonePe · Paytm · BHIM · Amazon Pay</p>
        </div>
      </div>
    </div>
  );
}

function HraReceiptPreview({ values }: { values: Record<string, string | number | boolean> }) {
  const tenant = String(values.tenant || "Tenant Name");
  const landlord = String(values.landlord || "Landlord Name");
  const monthlyRent = Math.max(0, Number(values.monthlyRent) || 0);
  const months = Math.min(12, Math.max(1, Math.round(Number(values.months) || 12)));
  const total = monthlyRent * months;
  const mode = String(values.mode) === "cash" ? "Cash" : "Bank / UPI / Cheque";
  const stampNeeded = mode === "Cash" && monthlyRent > 5000;

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <p className="inline-flex items-center gap-2 text-sm font-semibold">
          <Receipt className="h-4 w-4 text-primary" />
          Printable HRA Rent Receipt (Income Tax Proof)
        </p>
        <Button type="button" size="sm" variant="outline" onClick={() => window.print()} className="gap-1.5">
          <Printer className="h-3.5 w-3.5" /> Print / Save Receipt PDF
        </Button>
      </div>

      <div className="rounded-xl border-2 border-dashed border-border bg-background p-5 text-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between border-b pb-2">
          <p className="text-base font-bold uppercase tracking-wide">Rent Receipt</p>
          <p className="text-xs text-muted-foreground">Period: {months} Month(s) · {formatInr(monthlyRent)}/mo</p>
        </div>
        <p className="leading-relaxed">
          Received with thanks from <strong>{tenant}</strong> a sum of{" "}
          <strong>{formatInr(total)}</strong> ({months} month(s) @ {formatInr(monthlyRent)}/month) via{" "}
          <strong>{mode}</strong> towards house rent.
        </p>
        <div className="grid gap-3 pt-3 sm:grid-cols-2">
          <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>Landlord Name:</strong> {landlord}</p>
            {total > 100000 && (
              <p className="font-medium text-amber-600 dark:text-amber-400">
                Note: Attach Landlord PAN copy (annual rent &gt; ₹1,00,000).
              </p>
            )}
          </div>
          <div className="flex flex-col items-end justify-end">
            {stampNeeded && (
              <div className="mb-2 border border-dashed px-3 py-1.5 text-[10px] text-muted-foreground">
                Affix ₹1 Revenue Stamp
              </div>
            )}
            <div className="border-t pt-1 text-xs font-medium">Landlord Signature</div>
          </div>
        </div>
      </div>
    </div>
  );
}
