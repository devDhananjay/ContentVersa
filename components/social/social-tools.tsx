"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import { ToolProgress } from "@/components/tools/tool-progress";
import { useToolAction } from "@/lib/tools/use-tool-action";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Check, Copy, ArrowRight, Link2, MessageCircle, QrCode, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackToolEvent } from "@/lib/analytics/tool-events";

const WA_TEMPLATES = [
  {
    name: "Order Confirmation (MSME)",
    text: "Namaste! Thank you for your order with [Shop Name]. Your Order #[1234] is confirmed and will ship within 24 hours.",
  },
  {
    name: "Payment Reminder",
    text: "Hi [Name], gentle reminder for Invoice #[INV-101] of ₹[Amount]. You can pay conveniently via UPI ID: [yourname@upi]. Thank you!",
  },
  {
    name: "Appointment / Demo Confirmation",
    text: "Hi [Name], confirming your call with [Company] on [Date] at [Time] IST. Reply YES to confirm or let us know if you need to reschedule.",
  },
];

export function WhatsAppToolsWidget() {
  const [countryCode, setCountryCode] = useState("91");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("Hello! I found your contact via ContentVerse.");
  const [qrUrl, setQrUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const digits = `${countryCode.replace(/\D/g, "")}${phone.replace(/\D/g, "")}`;
  const waLink = digits.length >= 8
    ? `https://wa.me/${digits}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ""}`
    : "";

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "whatsapp-tools", module_hub: "social" });
  }, []);

  useEffect(() => {
    if (!waLink) {
      setQrUrl("");
      return;
    }
    QRCode.toDataURL(waLink, { width: 220, margin: 1 })
      .then(setQrUrl)
      .catch(() => setQrUrl(""));
  }, [waLink]);

  function wrapSelection(marker: string) {
    setMessage((m) => `${m}${m ? " " : ""}${marker}sample text${marker}`);
  }

  return (
    <Card>
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
          <label className="text-xs font-medium space-y-1">
            <span>Country Code</span>
            <Input value={countryCode} onChange={(e) => setCountryCode(e.target.value)} placeholder="91" />
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>WhatsApp Number (without leading 0)</span>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" inputMode="tel" />
          </label>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium">Pre-filled Message &amp; Formatting</span>
            <div className="flex flex-wrap gap-1.5">
              <Button type="button" size="sm" variant="outline" onClick={() => wrapSelection("*")} className="h-7 px-2 text-xs font-bold">*Bold*</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => wrapSelection("_")} className="h-7 px-2 text-xs italic">_Italic_</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => wrapSelection("~")} className="h-7 px-2 text-xs line-through">~Strike~</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => wrapSelection("```")} className="h-7 px-2 font-mono text-xs">```Mono```</Button>
            </div>
          </div>
          <Textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground">Business Templates (click to insert)</p>
          <div className="flex flex-wrap gap-2">
            {WA_TEMPLATES.map((tpl) => (
              <Button key={tpl.name} type="button" size="sm" variant="outline" onClick={() => setMessage(tpl.text)}>
                {tpl.name}
              </Button>
            ))}
          </div>
        </div>

        {waLink ? (
          <div className="flex flex-col gap-4 rounded-xl border bg-muted/20 p-4 sm:flex-row sm:items-center">
            {qrUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrUrl} alt="WhatsApp QR code" className="h-36 w-36 rounded-lg border bg-white p-1.5" />
            )}
            <div className="min-w-0 flex-1 space-y-2">
              <p className="break-all font-mono text-xs text-muted-foreground">{waLink}</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild onClick={() => trackToolEvent("tool_completed", { tool_slug: "whatsapp-tools", module_hub: "social" })}>
                  <a href={waLink} target="_blank" rel="noopener noreferrer" className="gap-1.5">
                    <MessageCircle className="h-4 w-4" /> Open WhatsApp Chat <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(waLink);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                    trackToolEvent("result_copied", { tool_slug: "whatsapp-tools", module_hub: "social" });
                  }}
                >
                  {copied ? <Check className="mr-1.5 h-4 w-4" /> : <Copy className="mr-1.5 h-4 w-4" />}
                  {copied ? "Link Copied" : "Copy Link"}
                </Button>
                {qrUrl && (
                  <Button asChild variant="outline">
                    <a href={qrUrl} download={`whatsapp-${digits}.png`}>Download QR</a>
                  </Button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Enter a valid 10-digit mobile number to generate your direct chat link &amp; QR code.</p>
        )}
      </CardContent>
    </Card>
  );
}

const EMOJI_BANK = ["✨", "🔥", "🚀", "💡", "📌", "✅", "🎯", "📈", "💰", "🇮🇳", "📚", "🎥", "👇", "💬", "⚡", "🏆"];

function toFancyUnicode(text: string, style: "bold" | "italic" | "mono"): string {
  const mapChar = (ch: string) => {
    const code = ch.charCodeAt(0);
    if (style === "bold") {
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d400 + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d41a + (code - 97));
      if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ce + (code - 48));
    } else if (style === "italic") {
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d434 + (code - 65));
      if (code >= 97 && code <= 122) return ch === "h" ? "ℎ" : String.fromCodePoint(0x1d44e + (code - 97));
    } else {
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d670 + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d68a + (code - 97));
      if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7f6 + (code - 48));
    }
    return ch;
  };
  return [...text].map(mapChar).join("");
}

export function CreatorSocialToolsWidget() {
  const [niche, setNiche] = useState("Personal Finance & Tech India");
  const [topic, setTopic] = useState("Best UPI & Tax Saving Tips 2027");
  const [fancyInput, setFancyInput] = useState("ContentVerse India");
  const [copiedKey, setCopiedKey] = useState("");

  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: "creator-tools", module_hub: "social" });
  }, []);

  const igBio = useMemo(
    () => `${fancyInput}\n✨ ${niche}\n📌 Practical guides & tools\n👇 Free resources below`,
    [fancyInput, niche],
  );
  const ytDesc = useMemo(
    () =>
      `${topic} — Complete breakdown for Indian audience.\n\n⏱️ Timestamps:\n00:00 Intro\n01:30 Key Takeaways\n\n🔗 Useful Tools: https://contentverse.co.in/tools\n\n#${niche.replace(/[^a-zA-Z0-9]/g, "")} #India`,
    [topic, niche],
  );

  async function copyVal(key: string, val: string) {
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1600);
    trackToolEvent("result_copied", { tool_slug: "creator-tools", module_hub: "social" });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <h2 className="inline-flex items-center gap-1.5 font-semibold">
            <Sparkles className="h-4 w-4 text-primary" /> Instagram Bio &amp; YouTube Metadata Builder
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium space-y-1">
              <span>Creator / Brand Name</span>
              <Input value={fancyInput} onChange={(e) => setFancyInput(e.target.value)} />
            </label>
            <label className="text-xs font-medium space-y-1">
              <span>Niche / Category</span>
              <Input value={niche} onChange={(e) => setNiche(e.target.value)} />
            </label>
            <label className="text-xs font-medium space-y-1 sm:col-span-2">
              <span>Video / Post Topic</span>
              <Input value={topic} onChange={(e) => setTopic(e.target.value)} />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 rounded-xl border p-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Instagram Bio ({igBio.length}/150)</span>
                <Button type="button" size="sm" variant="ghost" onClick={() => copyVal("bio", igBio)}>
                  {copiedKey === "bio" ? "Copied" : "Copy"}
                </Button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-muted-foreground">{igBio}</pre>
            </div>
            <div className="space-y-2 rounded-xl border p-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>YouTube Description Template</span>
                <Button type="button" size="sm" variant="ghost" onClick={() => copyVal("yt", ytDesc)}>
                  {copiedKey === "yt" ? "Copied" : "Copy"}
                </Button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-muted-foreground">{ytDesc}</pre>
            </div>
          </div>

          <div className="space-y-2 border-t pt-4">
            <p className="text-xs font-semibold">Fancy Unicode Fonts (for Instagram / Bio / Shorts)</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {(["bold", "italic", "mono"] as const).map((style) => {
                const styled = toFancyUnicode(fancyInput, style);
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => copyVal(style, styled)}
                    className="rounded-lg border p-2.5 text-left text-sm hover:border-primary"
                  >
                    <p className="text-[10px] uppercase text-muted-foreground">{style}</p>
                    <p className="truncate font-medium">{copiedKey === style ? "Copied!" : styled}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 border-t pt-4">
            <p className="text-xs font-semibold">Quick Creator Emojis (click to copy)</p>
            <div className="flex flex-wrap gap-1.5">
              {EMOJI_BANK.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => copyVal(em, em)}
                  className="rounded-lg border px-2.5 py-1.5 text-base hover:border-primary"
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-xs pt-2">
            <Link href="/tools/docverse/resize-image" className="text-primary hover:underline">Resize Instagram / YouTube Thumbnail<InlineForwardArrow /></Link>
            <Link href="/tools/text/character-limits" className="text-primary hover:underline">Check Social Character Limits<InlineForwardArrow /></Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function UrlShortenerQrWidget() {
  const scan = useToolAction();
  const [urlInput, setUrlInput] = useState("");
  const [shortResult, setShortResult] = useState("");
  const [shortErr, setShortErr] = useState("");
  const [busy, setBusy] = useState(false);

  const [scanResult, setScanResult] = useState("");
  const [scanErr, setScanErr] = useState("");

  async function shortenUrl(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setShortErr("");
    setShortResult("");
    try {
      const res = await fetch("/api/tools/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not shorten URL.");
      setShortResult(`${window.location.origin}${data.shortPath}`);
      trackToolEvent("tool_completed", { tool_slug: "url-shortener-qr", module_hub: "social" });
    } catch (err) {
      setShortErr(err instanceof Error ? err.message : "Failed to create short link.");
    } finally {
      setBusy(false);
    }
  }

  async function scanQrImage(file: File | undefined) {
    if (!file) return;
    setScanErr("");
    setScanResult("");
    try {
      const Detector = (window as unknown as {
        BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (src: ImageBitmap) => Promise<Array<{ rawValue?: string }>> };
      }).BarcodeDetector;
      if (!Detector) {
        setScanErr("QR BarcodeDetector API is not supported in this browser; try Chrome/Edge on Android or desktop.");
        return;
      }
      const bmp = await createImageBitmap(file);
      try {
        const detector = new Detector({ formats: ["qr_code"] });
        const codes = await detector.detect(bmp);
        if (!codes.length || !codes[0]?.rawValue) {
          setScanErr("No QR code detected in the selected image.");
        } else {
          setScanResult(codes[0].rawValue);
          trackToolEvent("tool_completed", { tool_slug: "qr-scanner", module_hub: "social" });
        }
      } finally {
        bmp.close();
      }
    } catch (err) {
      setScanErr(err instanceof Error ? err.message : "Could not scan QR image.");
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <h2 className="inline-flex items-center gap-1.5 font-semibold">
            <Link2 className="h-4 w-4 text-primary" /> Safe URL Shortener
          </h2>
          <form onSubmit={shortenUrl} className="flex flex-col gap-2 sm:flex-row">
            <Input
              type="url"
              required
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/your-long-page"
            />
            <Button type="submit" loading={busy}>{busy ? "Creating…" : "Shorten URL"}</Button>
          </form>
          {shortErr && <p role="alert" className="text-xs text-destructive">{shortErr}</p>}
          {shortResult && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-xs">
              <a href={shortResult} target="_blank" rel="noopener noreferrer" className="font-mono font-semibold text-primary underline">
                {shortResult}
              </a>
              <Button type="button" size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(shortResult)}>
                Copy Short URL
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <h2 className="inline-flex items-center gap-1.5 font-semibold">
            <QrCode className="h-4 w-4 text-primary" /> QR Code Image Scanner
          </h2>
          <Input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={scan.loading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void scan.run(() => scanQrImage(file));
              e.currentTarget.value = "";
            }}
          />
          {scan.loading && <ToolProgress>Scanning QR code…</ToolProgress>}
          {scanErr && <p role="alert" className="text-xs text-destructive">{scanErr}</p>}
          {scanResult && (
            <div className="rounded-lg border bg-muted/20 p-3 text-xs space-y-1">
              <p className="font-semibold">Decoded QR Content:</p>
              <p className="break-all font-mono">{scanResult}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
