"use client";

import { requestToolDownload } from "@/lib/tools/download-client";
import { GlassSelect } from "@/components/ui/glass-select";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Calendar,
  Check,
  Copy,
  Download,
  Hash,
  History,
  IndianRupee,
  Link2,
  Loader2,
  Percent,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ListenAudioButton } from "@/components/ui/listen-audio-button";
import { SpecialToolPreview } from "@/components/tools/special-tool-previews";
import { ResultShareCardButton } from "@/components/tools/result-share-card";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { AppLocale } from "@/lib/i18n/config";
import type { FinanceRuleVersion } from "@/lib/tools/finance-rules";
import type { CalcField, CalcOutput } from "@/lib/tools/verse-types";
import { readWorkflowCalcPrefill, saveWorkflowCalcState } from "@/lib/tools/workflow-handoff";

function getFieldIcon(field: CalcField) {
  if (field.type === "date") return Calendar;
  const hay = `${field.id} ${field.label} ${field.unit ?? ""}`.toLowerCase();
  if (hay.includes("%") || hay.includes("rate") || hay.includes("tax") || hay.includes("gst") || hay.includes("margin") || hay.includes("discount") || hay.includes("percent")) {
    return Percent;
  }
  if (hay.includes("₹") || hay.includes("inr") || hay.includes("amount") || hay.includes("salary") || hay.includes("price") || hay.includes("loan") || hay.includes("emi") || hay.includes("sip") || hay.includes("cost") || hay.includes("income") || hay.includes("ctc") || hay.includes("fee") || hay.includes("corpus")) {
    return IndianRupee;
  }
  if (hay.includes("year") || hay.includes("month") || hay.includes("day") || hay.includes("tenure") || hay.includes("age")) {
    return Calendar;
  }
  return field.type === "text" ? Type : Hash;
}

export function CalculatorWorkbench({
  toolSlug,
  title,
  fields,
  compute,
  rules,
  initialOverrides,
  locale = "en",
  resultTitle = title,
}: {
  toolSlug: string;
  title: string;
  fields: CalcField[];
  compute: (values: Record<string, string | number | boolean>, rules?: FinanceRuleVersion) => CalcOutput;
  rules?: FinanceRuleVersion;
  locale?: AppLocale;
  resultTitle?: string;
  initialOverrides?: Record<string, string | number | boolean>;
}) {
  const hi = locale === "hi";
  const initialValues = useMemo(() => {
    const out: Record<string, string | number | boolean> = {};
    for (const f of fields) out[f.id] = initialOverrides?.[f.id] ?? f.defaultValue;
    return out;
  }, [fields, initialOverrides]);

  const [values, setValues] = useState<Record<string, string | number | boolean>>(initialValues);
  const [prefilledFrom, setPrefilledFrom] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [downloadingCsv, setDownloadingCsv] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [history, setHistory] = useState<Array<{ at: string; summary: string }>>([]);
  const completedSent = useRef(false);
  const started = useRef(false);
  const edited = useRef(false);
  const previousError = useRef<string | null>(null);

  const historySlug = useMemo(() => title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), [title]);
  useEffect(() => {
    completedSent.current = false;
    started.current = false;
    edited.current = false;
    previousError.current = null;
    trackToolEvent("tool_opened", { tool_slug: toolSlug });
    if (!initialOverrides) {
      const params = new URLSearchParams(window.location.search);
      const urlOverrides: Record<string, string | number | boolean> = {};
      for (const f of fields) {
        const rawVal = params.get(f.id);
        if (rawVal === null) continue;
        if (f.type === "number") {
          const n = Number(rawVal);
          if (Number.isFinite(n)) urlOverrides[f.id] = n;
        } else if (f.type === "checkbox") {
          urlOverrides[f.id] = rawVal === "true" || rawVal === "1";
        } else {
          urlOverrides[f.id] = rawVal.slice(0, 120);
        }
      }
      if (Object.keys(urlOverrides).length > 0) {
        setValues((prev) => ({ ...prev, ...urlOverrides }));
        setPrefilledFrom(null);
      } else {
        const handoff = readWorkflowCalcPrefill(toolSlug, fields);
        if (handoff) {
          setValues((prev) => ({ ...prev, ...handoff.values }));
          setPrefilledFrom(handoff.sourceSlug);
        } else {
          setPrefilledFrom(null);
        }
      }
    }
    try {
      const raw = localStorage.getItem(`cv_calc_hist_${historySlug}`);
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, [fields, historySlug, initialOverrides, toolSlug]);

  const result = useMemo(() => compute(values, rules), [compute, rules, values]);

  const markCompletedIfValid = useCallback(() => {
    if (completedSent.current || result.error || !result.metrics.length) return;
    if (!started.current) {
      started.current = true;
      trackToolEvent("tool_started", { tool_slug: toolSlug });
    }
    completedSent.current = true;
    trackToolEvent("tool_completed", { tool_slug: toolSlug });
  }, [result, toolSlug]);

  useEffect(() => {
    if (!edited.current) return;
    const timer = window.setTimeout(() => {
      if (result.error && result.error !== previousError.current) {
        trackToolEvent("tool_failed", { tool_slug: toolSlug });
      }
      previousError.current = result.error ?? null;
      markCompletedIfValid();
    }, 300);
    return () => window.clearTimeout(timer);
  }, [markCompletedIfValid, result.error, toolSlug]);

  function saveSnapshot() {
    if (result.error || !result.metrics.length) return;
    markCompletedIfValid();
    const summary = result.metrics.map((m) => `${m.label}: ${m.value}`).join(" | ");
    const entry = { at: new Date().toLocaleString(hi ? "hi-IN" : "en-IN"), summary };
    const next = [entry, ...history].slice(0, 5);
    setHistory(next);
    try {
      localStorage.setItem(`cv_calc_hist_${historySlug}`, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function update(id: string, val: string | number | boolean) {
    setCopied(false);
    setCopyError(false);
    edited.current = true;
    if (!started.current) {
      started.current = true;
      trackToolEvent("tool_started", { tool_slug: toolSlug });
    }
    setValues((prev) => {
      const next = { ...prev, [id]: val };
      saveWorkflowCalcState(toolSlug, next);
      return next;
    });
  }

  function reset() {
    setCopied(false);
    setCopyError(false);
    setPrefilledFrom(null);
    edited.current = false;
    previousError.current = null;
    setValues(initialValues);
  }

  function loadExample() {
    setCopied(false);
    setCopyError(false);
    setPrefilledFrom(null);
    edited.current = true;
    const sample: Record<string, string | number | boolean> = { ...initialValues };
    for (const f of fields) {
      if (f.type === "number" && typeof f.defaultValue === "number") {
        const bumped = f.defaultValue > 0 ? Math.round(f.defaultValue * 1.25 * 100) / 100 : (f.min ?? 10);
        const clampedMax = f.max != null ? Math.min(f.max, bumped) : bumped;
        sample[f.id] = f.min != null ? Math.max(f.min, clampedMax) : clampedMax;
      } else if (f.type === "select" && f.options && f.options.length > 1) {
        const current = values[f.id];
        const nextOpt = f.options.find((o) => o.value !== current) ?? f.options[0];
        sample[f.id] = nextOpt.value;
      }
    }
    setValues(sample);
    saveWorkflowCalcState(toolSlug, sample);
  }

  function clearHistory() {
    setHistory([]);
    try {
      localStorage.removeItem(`cv_calc_hist_${historySlug}`);
    } catch {
      // ignore
    }
  }

  async function downloadCsv() {
    if (downloadingCsv) return;
    setDownloadingCsv(true);
    try {
      const lines = [
        hi ? ["फ़ील्ड", "मान"] : ["Field", "Value"],
        ...fields.map((f) => [f.label, String(values[f.id] ?? "")]),
        [],
        hi ? ["माप", "नतीजा"] : ["Metric", "Result"],
        ...result.metrics.map((m) => [m.label, m.value]),
        ...(result.breakdown?.map((b) => [b.label, b.value]) ?? []),
      ];
      if (result.schedule) {
        lines.push([], result.schedule.headers, ...result.schedule.rows.map((r) => r.map(String)));
      }
      const csv = lines
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\n");
      const blob = new Blob([hi ? "\uFEFF" : "", csv], { type: "text/csv;charset=utf-8" });
      if (!(await requestToolDownload(blob, `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-report.csv`))) return;
      markCompletedIfValid();
      trackToolEvent("file_downloaded", { tool_slug: toolSlug, format: "csv" });
    } finally {
      setDownloadingCsv(false);
    }
  }

  async function copySummary() {
    const summary = [
      resultTitle,
      ...result.metrics.map((m) => `${m.label}: ${m.value}`),
      ...(result.breakdown?.map((b) => `${b.label}: ${b.value}`) ?? []),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopyError(false);
      setCopied(true);
      markCompletedIfValid();
      trackToolEvent("result_copied", { tool_slug: toolSlug });
    } catch {
      setCopyError(true);
    }
  }

  function buildShareUrl() {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.search = "";
    for (const f of fields) {
      const val = values[f.id];
      if (val !== undefined && val !== f.defaultValue) {
        url.searchParams.set(f.id, String(val));
      }
    }
    return url.toString();
  }

  async function copyShareLink() {
    const shareUrl = buildShareUrl();
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
      trackToolEvent("tool_share", { tool_slug: toolSlug, label: "copy_link" });
    } catch {
      setCopyError(true);
    }
  }

  function shareOnWhatsApp() {
    const shareUrl = buildShareUrl();
    const lines = [
      `*${title}*`,
      ...result.metrics.slice(0, 4).map((m) => `${m.label}: ${m.value}`),
      shareUrl,
    ].join("\n");
    trackToolEvent("tool_share", { tool_slug: toolSlug, label: "whatsapp" });
    window.open(`https://wa.me/?text=${encodeURIComponent(lines)}`, "_blank", "noopener,noreferrer");
  }

  function printScorecard() {
    markCompletedIfValid();
    trackToolEvent("file_downloaded", { tool_slug: toolSlug, format: "print_pdf" });
    window.print();
  }

  const maxChart = result.chart?.reduce((acc, c) => Math.max(acc, Math.abs(c.value)), 0) || 1;

  return (
    <Card>
      <CardContent className="space-y-6 p-4 sm:p-6">
        {prefilledFrom && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-xs">
            <span className="text-foreground">
              {hi
                ? "पिछले टूल से संगत मान अपने-आप भरे गए हैं।"
                : "Carried over compatible values from your previous tool."}
            </span>
            <button
              type="button"
              onClick={reset}
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              {hi ? "डिफ़ॉल्ट पर लौटें" : "Use defaults"}
            </button>
          </div>
        )}
        <div className="grid gap-4 rounded-2xl border border-border/80 bg-muted/25 p-4 sm:grid-cols-2 sm:p-5">
          {fields.map((field) => {
            const val = values[field.id];
            if (field.type === "checkbox") {
              return (
                <label key={field.id} className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => update(field.id, e.target.checked)}
                  />
                  <span>{field.label}</span>
                </label>
              );
            }
            if (field.type === "select") {
              return (
                <label key={field.id} className="block space-y-1.5 text-sm font-medium">
                  <span>{field.label}</span>
                  <div className="relative">
                    <GlassSelect
                      aria-label={field.label}
                      value={String(val)}
                      onChange={(e) => update(field.id, e.target.value)}
                      className="h-10 w-full text-sm"
                    >
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </GlassSelect>
                  </div>
                  {field.help && <span className="block text-xs font-normal text-muted-foreground">{field.help}</span>}
                </label>
              );
            }
            const FieldIcon = getFieldIcon(field);
            const numDefault = Number(field.defaultValue);
            const sMin = field.min ?? 0;
            const sMax = field.max ?? (Number.isFinite(numDefault) && numDefault > 0 ? Math.max(100, Math.round(numDefault * 4)) : 1000);
            const showSlider = field.type === "number" && Number.isFinite(sMin) && Number.isFinite(sMax) && sMax > sMin;
            const presets =
              showSlider && Number.isFinite(numDefault) && numDefault > 0
                ? [...new Set([0.5, 1, 2].map((m) => {
                    const raw = numDefault * m;
                    const step = field.step ?? 1;
                    const rounded = step >= 1 ? Math.round(raw / step) * step : Number(raw.toFixed(2));
                    return Math.min(sMax, Math.max(sMin, rounded));
                  }))].filter((p) => p !== Number(val))
                : [];
            return (
              <label key={field.id} className="block space-y-1.5 text-sm font-medium">
                <span className="flex items-center justify-between gap-2">
                  <span>{field.label}</span>
                  {field.unit && <span className="text-xs text-muted-foreground">{field.unit}</span>}
                </span>
                <div className="relative">
                  <FieldIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input
                    type={field.type}
                    aria-label={field.label}
                    value={String(val ?? "")}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    placeholder={field.placeholder}
                    className="pl-9"
                    onChange={(e) =>
                      update(field.id, field.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)
                    }
                  />
                </div>
                {showSlider && (
                  <div className="space-y-1.5 pt-0.5 print:hidden">
                    <input
                      type="range"
                      aria-label={`${field.label} slider`}
                      min={sMin}
                      max={sMax}
                      step={field.step ?? (sMax - sMin > 100 ? Math.max(1, Math.round((sMax - sMin) / 100)) : 1)}
                      value={Math.min(sMax, Math.max(sMin, Number(val) || sMin))}
                      onChange={(e) => update(field.id, Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-primary"
                    />
                    {presets.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {presets.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => update(field.id, preset)}
                            className="rounded-full border border-border/80 bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition hover:border-primary/50 hover:text-primary"
                          >
                            {preset >= 1000 ? preset.toLocaleString("en-IN") : preset}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {field.help && <span className="block text-xs font-normal text-muted-foreground">{field.help}</span>}
              </label>
            );
          })}
        </div>

        {result.error ? (
          <p role="alert" className="text-sm text-destructive">
            {result.error}
          </p>
        ) : (
          <div className="space-y-5 border-t pt-5">
            <h2 className="font-display text-xl font-semibold tracking-tight">{hi ? "गणना का नतीजा" : "Your result"}</h2>
            <div className="tool-comparison-result grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.metrics.map((m) => (
                <div
                  key={m.label}
                  className={
                    m.highlight
                      ? "rounded-2xl border border-primary bg-primary p-4 text-primary-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md [&>p:first-child]:text-primary-foreground/75"
                      : "rounded-2xl border border-border/80 bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                  }
                >
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="mt-1 font-display text-xl font-bold tabular-nums tracking-tight [overflow-wrap:anywhere]">{m.value}</p>
                </div>
              ))}
            </div>

            <SpecialToolPreview toolSlug={toolSlug} values={values} />

            {result.chart?.length ? (() => {
              const chartItems = result.chart;
              const sumAbs = chartItems.reduce((acc, c) => acc + Math.abs(c.value), 0) || 1;
              const palette = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];
              const radius = 42;
              const circumference = 2 * Math.PI * radius;
              let offsetAcc = 0;
              return (
                <div className="space-y-3 rounded-xl border p-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <BarChart3 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>{hi ? "चार्ट में देखें" : "Visual breakdown"}</span>
                  </p>
                  <div className="grid items-center gap-5 md:grid-cols-[140px_1fr]">
                    {chartItems.length >= 2 && (
                      <div className="mx-auto flex flex-col items-center">
                        <svg viewBox="0 0 112 112" className="h-28 w-28 -rotate-90" aria-hidden="true">
                          <circle cx="56" cy="56" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="14" />
                          {chartItems.map((item, idx) => {
                            const frac = Math.max(0.02, Math.abs(item.value) / sumAbs);
                            const dash = frac * circumference;
                            const strokeDashoffset = -offsetAcc;
                            offsetAcc += dash;
                            return (
                              <circle
                                key={item.label}
                                cx="56"
                                cy="56"
                                r={radius}
                                fill="none"
                                stroke={palette[idx % palette.length]}
                                strokeWidth="14"
                                strokeDasharray={`${dash} ${circumference}`}
                                strokeDashoffset={strokeDashoffset}
                                className="transition-[stroke-dasharray] duration-300 ease-out"
                              />
                            );
                          })}
                        </svg>
                      </div>
                    )}
                    <div className="space-y-2.5">
                      {chartItems.map((bar, idx) => {
                        const pct = Math.max(2, Math.min(100, (Math.abs(bar.value) / maxChart) * 100));
                        const sharePct = ((Math.abs(bar.value) / sumAbs) * 100).toFixed(1);
                        return (
                          <div key={bar.label} className="space-y-1 text-xs">
                            <div className="flex justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: palette[idx % palette.length] }} />
                                <span>{bar.label}</span>
                              </span>
                              <span className="font-medium tabular-nums">{bar.formatted} ({sharePct}%)</span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className={bar.colorClass ?? "h-full rounded-full bg-primary transition-[width] duration-300 ease-out"}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })() : null}

            {result.breakdown?.length ? (
              <dl className="grid gap-2 rounded-xl border p-4 text-sm sm:grid-cols-2">
                {result.breakdown.map((item) => (
                  <div key={item.label} className="flex justify-between gap-4 border-b border-border/50 pb-1.5">
                    <dt className="text-muted-foreground">{item.label}</dt>
                    <dd className="font-medium text-right">{item.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {result.schedule && result.schedule.rows.length > 0 && (
              <div className="max-h-72 overflow-auto rounded-xl border">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-muted">
                    <tr>
                      {result.schedule.headers.map((h) => (
                        <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.schedule.rows.map((row, idx) => (
                      <tr key={idx} className="border-t">
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-3 py-1.5 tabular-nums">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {result.note && (
              <p className="text-xs text-muted-foreground">{result.note}</p>
            )}
            {history.length > 0 && (
              <div className="rounded-lg border bg-muted/20 p-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 font-semibold">
                    <History className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>{hi ? "इस डिवाइस पर सहेजी गई हाल की गणनाएँ" : "Recent saved calculations (on this device)"}</span>
                  </p>
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>{hi ? "साफ़ करें" : "Clear"}</span>
                  </button>
                </div>
                {history.map((h, i) => (
                  <p key={i} className="text-muted-foreground">{h.at} — {h.summary}</p>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="flex flex-wrap gap-2 border-t pt-4 print:hidden">
          <Button type="button" variant="outline" onClick={loadExample} className="min-h-11 gap-1.5 transition-transform active:scale-[0.98]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{hi ? "उदाहरण देखें" : "Try example"}</span>
          </Button>
          <Button type="button" variant="outline" onClick={reset} className="min-h-11 gap-1.5 transition-transform active:scale-[0.98]">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{hi ? "फिर से भरें" : "Reset"}</span>
          </Button>
          {!result.error && result.metrics.length > 0 && (
            <>
              <Button type="button" variant="outline" onClick={copySummary} className="min-h-11 gap-1.5 transition-transform active:scale-[0.98]">
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? (hi ? "सारांश कॉपी हुआ" : "Copied summary") : (hi ? "सारांश कॉपी करें" : "Copy summary")}</span>
              </Button>
              <ListenAudioButton
                text={[resultTitle, ...result.metrics.map((m) => `${m.label}: ${m.value}`)].join(". ")}
                lang={hi ? "hi-IN" : "en-IN"}
                label={hi ? "नतीजा सुनें" : "Listen result"}
                className="min-h-11"
              />
              <Button type="button" variant="outline" onClick={copyShareLink} className="min-h-11 gap-1.5">
                {linkCopied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{linkCopied ? (hi ? "लिंक कॉपी हुआ" : "Link copied") : (hi ? "लिंक शेयर करें" : "Share link")}</span>
              </Button>
              <Button type="button" variant="outline" onClick={shareOnWhatsApp} className="min-h-11 gap-1.5">
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{hi ? "WhatsApp पर भेजें" : "WhatsApp"}</span>
              </Button>
              <ResultShareCardButton toolSlug={toolSlug} title={title} metrics={result.metrics} hi={hi} />
              <Button type="button" variant="outline" onClick={printScorecard} className="min-h-11 gap-1.5">
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{hi ? "प्रिंट / PDF" : "Print / PDF"}</span>
              </Button>
              <Button type="button" variant="outline" disabled={downloadingCsv} onClick={downloadCsv} className="min-h-11 gap-1.5 transition-transform active:scale-[0.98]">
                {downloadingCsv ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{downloadingCsv ? (hi ? "डाउनलोड हो रहा है…" : "Preparing CSV…") : (hi ? "CSV रिपोर्ट डाउनलोड करें" : "Download CSV report")}</span>
              </Button>
              <Button type="button" variant="outline" onClick={saveSnapshot} className="min-h-11 gap-1.5">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{hi ? "इस डिवाइस पर सहेजें" : "Save to local history"}</span>
              </Button>
            </>
          )}
        </div>
        {copyError && (
          <p role="status" className="text-sm text-muted-foreground">
            {hi ? "सारांश कॉपी नहीं हुआ। CSV डाउनलोड करें या स्क्रीन से नतीजा चुनें।" : "Couldn’t copy the summary. You can download the CSV or select the result on screen."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
