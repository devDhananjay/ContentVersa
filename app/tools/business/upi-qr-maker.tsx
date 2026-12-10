"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function UpiQrMaker() {
  const [vpa, setVpa] = useState("merchant@upi");
  const [name, setName] = useState("Business Name");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("Invoice Payment");
  const [qrUrl, setQrUrl] = useState("");
  const [error, setError] = useState("");

  const cleanVpa = vpa.trim();
  const validVpa = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/.test(cleanVpa);
  const upiUri = (() => {
    const params = new URLSearchParams({ pa: cleanVpa, pn: name.trim() || cleanVpa, cu: "INR" });
    if (amount && Number(amount) > 0) params.set("am", Number(amount).toFixed(2));
    if (note.trim()) params.set("tn", note.trim());
    return `upi://pay?${params.toString()}`;
  })();

  useEffect(() => {
    if (!validVpa) {
      setQrUrl("");
      setError("Enter a valid UPI ID format like name@bank.");
      return;
    }
    setError("");
    QRCode.toDataURL(upiUri, { width: 320, margin: 2 })
      .then(setQrUrl)
      .catch(() => setError("Could not generate QR image."));
  }, [upiUri, validVpa]);

  return (
    <Card>
      <CardContent className="grid gap-6 p-4 sm:grid-cols-2 sm:p-6">
        <div className="space-y-3">
          <label className="block space-y-1 text-sm font-medium">
            <span>UPI ID (VPA)</span>
            <Input value={vpa} onChange={(e) => setVpa(e.target.value)} placeholder="yourname@okaxis" />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Payee / Business Name</span>
            <Input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Fixed Amount in ₹ (optional)</span>
            <Input type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Leave blank for any amount" />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Payment Note (optional)</span>
            <Input value={note} maxLength={50} onChange={(e) => setNote(e.target.value)} />
          </label>
        </div>

        <div className="flex flex-col items-center justify-center space-y-3 rounded-xl border bg-muted/20 p-5 text-center">
          {error ? (
            <p role="alert" className="text-sm text-destructive">{error}</p>
          ) : qrUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrUrl} alt={`UPI QR for ${cleanVpa}`} className="h-56 w-56 rounded-lg border bg-white p-2" />
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold">{name.trim() || cleanVpa}</p>
                <p className="text-muted-foreground">UPI ID: {cleanVpa}</p>
                {amount && Number(amount) > 0 && <p className="font-medium">Amount: ₹{Number(amount).toFixed(2)}</p>}
              </div>
              <Button asChild size="sm">
                <a href={qrUrl} download={`upi-qr-${cleanVpa.replace(/[^a-z0-9]/gi, "-")}.png`}>Download QR PNG</a>
              </Button>
            </>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
