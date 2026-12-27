"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckSquare, ArrowRight, KeyRound, Link2, Mail, MessageSquareWarning, QrCode, ShieldAlert, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  analyzePasswordLocally,
  analyzeScamText,
  checkUpiIdFormat,
  inspectSuspiciousUrl,
  parseEmailHeaders,
} from "@/lib/cyberverse/analyzers";
import { PasswordGenerator } from "@/app/tools/text/text-generators";

type TabId = "password" | "url" | "scam" | "qr" | "email" | "guides";

const PRIVACY_CHECKLIST = [
  "Never share OTP, UPI PIN, or screen-sharing access (AnyDesk/TeamViewer) with callers.",
  "Use Masked Aadhaar (hide first 8 digits) when submitting KYC photocopies.",
  "Strip EXIF GPS metadata from photos before posting publicly online.",
  "Enable 2-Step Verification (2FA) on primary email, UPI, and bank apps.",
  "Verify job offers directly on the company's official career domain — never pay security deposits.",
];

export function CyberVerseWorkbench() {
  const [tab, setTab] = useState<TabId>("password");

  // 1. Local Password Checker
  const [pwd, setPwd] = useState("");
  const pwdReport = useMemo(() => analyzePasswordLocally(pwd), [pwd]);

  // 2. URL Analyzer
  const [urlInput, setUrlInput] = useState("https://contentverse.co.in");
  const urlReport = useMemo(() => inspectSuspiciousUrl(urlInput), [urlInput]);

  // 3. Scam SMS & Fake Job Offer + UPI Check
  const [scamMode, setScamMode] = useState<"sms" | "job">("sms");
  const [scamText, setScamText] = useState(
    "Dear customer your KYC is pending! Click http://sbi-kyc-verify.xyz/update within 2 hours or account will be blocked.",
  );
  const scamReport = useMemo(() => analyzeScamText(scamText, scamMode), [scamText, scamMode]);
  const [upiInput, setUpiInput] = useState("example@okaxis");
  const upiReport = useMemo(() => checkUpiIdFormat(upiInput), [upiInput]);

  // 4. QR Code Scanner (BarcodeDetector image decode + payload preview)
  const [qrDecoded, setQrDecoded] = useState("");
  const [qrStatus, setQrStatus] = useState("");
  const qrUrlRisk = useMemo(() => (qrDecoded ? inspectSuspiciousUrl(qrDecoded) : null), [qrDecoded]);

  async function scanQrFile(file: File | undefined) {
    if (!file) return;
    setQrStatus("");
    const Detector = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (img: ImageBitmap) => Promise<Array<{ rawValue: string }>> } }).BarcodeDetector;
    if (!Detector) {
      setQrStatus("Browser BarcodeDetector API is unavailable in this browser. Paste QR text below to inspect safely.");
      return;
    }
    try {
      const bmp = await createImageBitmap(file);
      try {
        const det = new Detector({ formats: ["qr_code"] });
        const found = await det.detect(bmp);
        if (found.length) {
          setQrDecoded(found[0].rawValue);
          setQrStatus("QR decoded locally without opening the destination.");
        } else {
          setQrStatus("No QR code detected in the uploaded image.");
        }
      } finally {
        bmp.close();
      }
    } catch {
      setQrStatus("Could not scan QR image in this browser.");
    }
  }

  // 5. Email Header Analyzer
  const [headersRaw, setHeadersRaw] = useState(
    "From: Alerts <alerts@example.com>\nReturn-Path: <bounce@example.com>\nAuthentication-Results: mx.google.com; dkim=pass; spf=pass; dmarc=pass\nReceived: from mail.example.com by mx.google.com",
  );
  const headerReport = useMemo(() => parseEmailHeaders(headersRaw), [headersRaw]);

  // 6. Privacy Checklist
  const [checkedPrivacy, setCheckedPrivacy] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs space-y-1">
        <p className="font-semibold inline-flex items-center gap-1.5">
          <ShieldAlert className="h-4 w-4 text-amber-500" /> Security &amp; Limitations Notice
        </p>
        <p className="text-muted-foreground">
          Passwords are checked 100% locally in browser memory and never sent to any server. URL, SMS, QR, and email analyzers use heuristic risk indicators and <strong>cannot guarantee</strong> that any link, message, or payment request is safe.
        </p>
      </div>

      <nav aria-label="CyberVerse tools" className="flex flex-wrap gap-2">
        {(
          [
            ["password", "Password Checker & Generator"],
            ["url", "Suspicious URL Analyzer"],
            ["scam", "Scam SMS, Job Offer & UPI Check"],
            ["qr", "QR Scanner & Safe Preview"],
            ["email", "Email Header Analyzer"],
            ["guides", "Cybercrime 1930 & Privacy Tools"],
          ] as Array<[TabId, string]>
        ).map(([id, label]) => (
          <Button key={id} type="button" size="sm" variant={tab === id ? "default" : "outline"} onClick={() => setTab(id)}>
            {label}
          </Button>
        ))}
      </nav>

      {tab === "password" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <KeyRound className="h-5 w-5 text-primary" />
                Local-Only Password Strength Checker
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                placeholder="Type a password to test locally (never transmitted)..."
              />
              <div className="flex items-center justify-between text-sm">
                <span>Strength: <strong>{pwd ? pwdReport.label : "Enter password"}</strong></span>
                <Badge variant="outline">{pwdReport.entropyBits} bits entropy</Badge>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    pwdReport.score >= 3 ? "bg-emerald-500" : pwdReport.score === 2 ? "bg-amber-500" : "bg-rose-500"
                  }`}
                  style={{ width: `${pwd ? (pwdReport.score + 1) * 20 : 0}%` }}
                />
              </div>
              {pwdReport.warnings.length > 0 && pwd && (
                <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                  {pwdReport.warnings.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Secure Password Generator (Web Crypto)</CardTitle></CardHeader>
            <CardContent><PasswordGenerator /></CardContent>
          </Card>
        </div>
      )}

      {tab === "url" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Link2 className="h-5 w-5 text-primary" />
              Suspicious URL &amp; Phishing Risk Analyzer (Does Not Open Link)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="Paste suspicious URL (e.g. https://...)" />
            <div className="rounded-xl border p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">Heuristic Indicator:</span>
                <Badge variant={urlReport.riskLevel === "Low Heuristic Risk" ? "secondary" : "destructive"}>
                  {urlReport.riskLevel}
                </Badge>
              </div>
              {urlReport.hostname && <p className="text-xs text-muted-foreground">Target Host: <code>{urlReport.hostname}</code> ({urlReport.scheme})</p>}
              <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                {urlReport.flags.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
              <p className="text-[11px] text-muted-foreground pt-1">{urlReport.confidenceNote}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "scam" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MessageSquareWarning className="h-5 w-5 text-primary" />
                Scam SMS &amp; Fake Job Offer Analyzer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button type="button" size="sm" variant={scamMode === "sms" ? "default" : "outline"} onClick={() => setScamMode("sms")}>SMS / WhatsApp Message</Button>
                <Button type="button" size="sm" variant={scamMode === "job" ? "default" : "outline"} onClick={() => setScamMode("job")}>Job Offer / Recruiter</Button>
              </div>
              <Textarea rows={5} value={scamText} onChange={(e) => setScamText(e.target.value)} />
              <div className="rounded-xl border p-3.5 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Detected Fraud Signals</span>
                  <Badge variant={scamReport.riskLevel === "Low" ? "secondary" : "destructive"}>{scamReport.riskLevel} Risk</Badge>
                </div>
                {scamReport.indicators.length ? (
                  <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                    {scamReport.indicators.map((ind, i) => <li key={i}>{ind}</li>)}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">No common keyword red flags found (still verify sender identity independently).</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">UPI ID (VPA) Format Checker</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Input value={upiInput} onChange={(e) => setUpiInput(e.target.value)} placeholder="e.g. merchant@okaxis" />
              <div className="rounded-xl border p-3.5 text-xs space-y-1.5">
                <p className={upiReport.valid ? "font-semibold text-emerald-600" : "font-semibold text-destructive"}>
                  {upiReport.valid ? "Valid UPI VPA Format" : "Invalid UPI Format"}
                </p>
                <p className="text-muted-foreground">{upiReport.notes}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "qr" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <QrCode className="h-5 w-5 text-primary" />
              QR Code Scanner &amp; Safe Destination Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="block text-xs font-medium space-y-1.5">
              <span>Upload QR Image to Inspect Without Opening</span>
              <Input type="file" accept="image/*" onChange={(e) => void scanQrFile(e.target.files?.[0])} />
            </label>
            {qrStatus && <p className="text-xs text-muted-foreground">{qrStatus}</p>}
            <label className="block text-xs font-medium space-y-1.5">
              <span>Decoded / Pasted QR Payload</span>
              <Input value={qrDecoded} onChange={(e) => setQrDecoded(e.target.value)} placeholder="https://... or upi://pay?..." />
            </label>
            {qrDecoded && (
              <div className="rounded-xl border p-4 space-y-2 text-xs">
                <p><strong>Raw Destination:</strong> <code className="break-all">{qrDecoded}</code></p>
                {qrDecoded.toLowerCase().startsWith("upi://") ? (
                  <p className="text-amber-600 font-medium">
                    <AlertTriangle className="mr-1 inline h-3.5 w-3.5" />
                    This is a UPI payment request QR. Scanning a QR sends money OUT of your account — you never scan a QR to receive money.
                  </p>
                ) : qrUrlRisk ? (
                  <p>URL Risk Check: <strong>{qrUrlRisk.riskLevel}</strong> — {qrUrlRisk.flags.join(" ")}</p>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "email" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Mail className="h-5 w-5 text-primary" />
              Client-Side Email Header Analyzer (SPF / DKIM / DMARC)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea rows={6} value={headersRaw} onChange={(e) => setHeadersRaw(e.target.value)} className="font-mono text-xs" />
            <div className="grid gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">SPF</p><p className="font-bold uppercase">{headerReport.spf}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">DKIM</p><p className="font-bold uppercase">{headerReport.dkim}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">DMARC</p><p className="font-bold uppercase">{headerReport.dmarc}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Received Hops</p><p className="font-bold">{headerReport.receivedHops}</p></div>
            </div>
            {headerReport.warnings.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-xs text-amber-600">
                {headerReport.warnings.map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "guides" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                Official Indian Cybercrime Reporting Portals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="rounded-lg border p-3 space-y-1">
                <p className="font-semibold text-sm">National Cyber Crime Helpline: Dial 1930</p>
                <p className="text-muted-foreground">For financial/UPI cyber fraud, call 1930 immediately to freeze suspicious transfers and file a complaint online.</p>
                <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                  https://cybercrime.gov.in/ <ArrowRight className="h-3 w-3" />
                </a>
              </div>
              <div className="rounded-lg border p-3 space-y-1">
                <p className="font-semibold text-sm">Sanchar Saathi — Report Suspected Fraud Calls/SMS (Chakshu)</p>
                <a href="https://sancharsaathi.gov.in/sfc/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                  https://sancharsaathi.gov.in/sfc/ <ArrowRight className="h-3 w-3" />
                </a>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link href="/tools/docverse/aadhaar-masking" className="rounded-full border px-3 py-1.5 text-primary hover:border-primary">Aadhaar Masking Tool<InlineForwardArrow /></Link>
                <Link href="/tools/docverse/image-exif-metadata" className="rounded-full border px-3 py-1.5 text-primary hover:border-primary">Remove Image EXIF Metadata<InlineForwardArrow /></Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckSquare className="h-4 w-4 text-primary" /> Digital Safety &amp; Privacy Checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {PRIVACY_CHECKLIST.map((item) => (
                <label key={item} className="flex items-start gap-2 rounded-lg border p-2.5 cursor-pointer">
                  <input type="checkbox" checked={Boolean(checkedPrivacy[item])} onChange={() => setCheckedPrivacy((p) => ({ ...p, [item]: !p[item] }))} className="mt-0.5" />
                  <span>{item}</span>
                </label>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
