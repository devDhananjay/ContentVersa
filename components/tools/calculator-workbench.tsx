"use client";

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
  Percent,
  RotateCcw,
  Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { AppLocale } from "@/lib/i18n/config";
import type { FinanceRuleVersion } from "@/lib/tools/finance-rules";
import type { CalcField, CalcOutput } from "@/lib/tools/verse-types";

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
  const [copied, setCopied] = useState(false);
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
    try {
      const raw = localStorage.getItem(`cv_calc_hist_${historySlug}`);
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, [historySlug, toolSlug]);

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
    setValues((prev) => ({ ...prev, [id]: val }));
  }

  function reset() {
    setCopied(false);
    setCopyError(false);
    edited.current = false;
    previousError.current = null;
    setValues(initialValues);
  }

  function downloadCsv() {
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
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    markCompletedIfValid();
    trackToolEvent("file_downloaded", { tool_slug: toolSlug, format: "csv" });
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

  const maxChart = result.chart?.reduce((acc, c) => Math.max(acc, Math.abs(c.value)), 0) || 1;

  return (
    <Card>
      <CardContent className="space-y-6 p-4 sm:p-6">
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
                {field.slider && field.type === "number" && field.min != null && field.max != null && (
                  <input
                    type="range"
                    aria-label={`${field.label} slider`}
                    min={field.min}
                    max={field.max}
                    step={field.step ?? 1}
                    value={Number(val) || field.min}
                    onChange={(e) => update(field.id, Number(e.target.value))}
                    className="w-full accent-primary"
                  />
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
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.metrics.map((m) => (
                <div
                  key={m.label}
                  className={
                    m.highlight
                      ? "rounded-2xl border border-primary bg-primary p-4 text-primary-foreground [&>p:first-child]:text-primary-foreground/75"
                      : "rounded-2xl border border-border/80 bg-card p-4"
                  }
                >
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="mt-1 font-display text-xl font-bold tabular-nums tracking-tight [overflow-wrap:anywhere]">{m.value}</p>
                </div>
              ))}
            </div>

            {result.chart?.length ? (
              <div className="space-y-2 rounded-xl border p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <BarChart3 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>{hi ? "चार्ट में देखें" : "Visual breakdown"}</span>
                </p>
                <div className="space-y-2.5">
                  {result.chart.map((bar) => {
                    const pct = Math.max(2, Math.min(100, (Math.abs(bar.value) / maxChart) * 100));
                    return (
                      <div key={bar.label} className="space-y-1 text-xs">
                        <div className="flex justify-between gap-2">
                          <span>{bar.label}</span>
                          <span className="font-medium">{bar.formatted}</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className={bar.colorClass ?? "h-full rounded-full bg-primary"}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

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
                <p className="inline-flex items-center gap-1.5 font-semibold">
                  <History className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>{hi ? "इस डिवाइस पर सहेजी गई हाल की गणनाएँ" : "Recent saved calculations (on this device)"}</span>
                </p>
                {history.map((h, i) => (
                  <p key={i} className="text-muted-foreground">{h.at} — {h.summary}</p>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="flex flex-wrap gap-2 border-t pt-4">
          <Button type="button" variant="outline" onClick={reset} className="min-h-11 gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{hi ? "फिर से भरें" : "Reset"}</span>
          </Button>
          {!result.error && result.metrics.length > 0 && (
            <>
              <Button type="button" variant="outline" onClick={copySummary} className="min-h-11 gap-1.5">
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? (hi ? "सारांश कॉपी हुआ" : "Copied summary") : (hi ? "सारांश कॉपी करें" : "Copy summary")}</span>
              </Button>
              <Button type="button" variant="outline" onClick={downloadCsv} className="min-h-11 gap-1.5">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{hi ? "CSV रिपोर्ट डाउनलोड करें" : "Download CSV report"}</span>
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
