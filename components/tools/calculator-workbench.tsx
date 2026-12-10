"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { FinanceRuleVersion } from "@/lib/tools/finance-rules";
import type { CalcField, CalcOutput } from "@/lib/tools/verse-types";

export function CalculatorWorkbench({
  title,
  fields,
  compute,
  rules,
  initialOverrides,
}: {
  title: string;
  fields: CalcField[];
  compute: (values: Record<string, string | number | boolean>, rules?: FinanceRuleVersion) => CalcOutput;
  rules?: FinanceRuleVersion;
  initialOverrides?: Record<string, string | number | boolean>;
}) {
  const initialValues = useMemo(() => {
    const out: Record<string, string | number | boolean> = {};
    for (const f of fields) out[f.id] = initialOverrides?.[f.id] ?? f.defaultValue;
    return out;
  }, [fields, initialOverrides]);

  const [values, setValues] = useState<Record<string, string | number | boolean>>(initialValues);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<Array<{ at: string; summary: string }>>([]);

  const slug = useMemo(() => title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), [title]);
  useEffect(() => {
    trackToolEvent("tool_opened", { tool_slug: slug });
    try {
      const raw = localStorage.getItem(`cv_calc_hist_${slug}`);
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, [slug]);

  const result = useMemo(() => compute(values, rules), [compute, rules, values]);

  function saveSnapshot() {
    if (result.error || !result.metrics.length) return;
    const summary = result.metrics.map((m) => `${m.label}: ${m.value}`).join(" | ");
    const entry = { at: new Date().toLocaleString("en-IN"), summary };
    const next = [entry, ...history].slice(0, 5);
    setHistory(next);
    try {
      localStorage.setItem(`cv_calc_hist_${slug}`, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function update(id: string, val: string | number | boolean) {
    setCopied(false);
    setValues((prev) => ({ ...prev, [id]: val }));
  }

  function reset() {
    setCopied(false);
    setValues(initialValues);
  }

  function downloadCsv() {
    const lines = [
      ["Field", "Value"],
      ...fields.map((f) => [f.label, String(values[f.id] ?? "")]),
      [],
      ["Metric", "Result"],
      ...result.metrics.map((m) => [m.label, m.value]),
      ...(result.breakdown?.map((b) => [b.label, b.value]) ?? []),
    ];
    if (result.schedule) {
      lines.push([], result.schedule.headers, ...result.schedule.rows.map((r) => r.map(String)));
    }
    const csv = lines
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    trackToolEvent("file_downloaded", { tool_slug: slug, format: "csv" });
  }

  async function copySummary() {
    const summary = [
      title,
      ...result.metrics.map((m) => `${m.label}: ${m.value}`),
      ...(result.breakdown?.map((b) => `${b.label}: ${b.value}`) ?? []),
    ].join("\n");
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    trackToolEvent("result_copied", { tool_slug: slug });
  }

  const maxChart = result.chart?.reduce((acc, c) => Math.max(acc, Math.abs(c.value)), 0) || 1;

  return (
    <Card>
      <CardContent className="space-y-6 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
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
                  <select
                    aria-label={field.label}
                    value={String(val)}
                    onChange={(e) => update(field.id, e.target.value)}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {field.help && <span className="block text-xs font-normal text-muted-foreground">{field.help}</span>}
                </label>
              );
            }
            return (
              <label key={field.id} className="block space-y-1.5 text-sm font-medium">
                <span className="flex items-center justify-between gap-2">
                  <span>{field.label}</span>
                  {field.unit && <span className="text-xs text-muted-foreground">{field.unit}</span>}
                </span>
                <Input
                  type={field.type}
                  value={String(val ?? "")}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  placeholder={field.placeholder}
                  onChange={(e) =>
                    update(field.id, field.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)
                  }
                />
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

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={reset}>
            Reset
          </Button>
          {!result.error && result.metrics.length > 0 && (
            <>
              <Button type="button" variant="outline" onClick={copySummary}>
                {copied ? "Copied summary" : "Copy summary"}
              </Button>
              <Button type="button" variant="outline" onClick={downloadCsv}>
                Download CSV report
              </Button>
              <Button type="button" variant="outline" onClick={saveSnapshot}>
                Save to local history
              </Button>
            </>
          )}
        </div>

        {result.error ? (
          <p role="alert" className="text-sm text-destructive">
            {result.error}
          </p>
        ) : (
          <div className="space-y-5 border-t pt-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.metrics.map((m) => (
                <div
                  key={m.label}
                  className={
                    m.highlight
                      ? "rounded-xl border border-primary/40 bg-primary/5 p-3.5"
                      : "rounded-xl border bg-muted/20 p-3.5"
                  }
                >
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="mt-1 text-lg font-bold tracking-tight">{m.value}</p>
                </div>
              ))}
            </div>

            {result.chart?.length ? (
              <div className="space-y-2 rounded-xl border p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Visual breakdown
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
                <p className="font-semibold">Recent saved calculations (on this device)</p>
                {history.map((h, i) => (
                  <p key={i} className="text-muted-foreground">{h.at} — {h.summary}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
