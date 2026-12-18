"use client";

import { useReportWebVitals } from "next/web-vitals";
import { localeFromPathname, stripLocalePrefix } from "@/lib/i18n/config";

type Metric = Parameters<Parameters<typeof useReportWebVitals>[0]>[0];
const initialPath = typeof window === "undefined" ? "" : window.location.pathname;

function reportToolMetric(metric: Metric) {
  if (metric.name !== "LCP" && metric.name !== "INP" && metric.name !== "CLS") return;
  const path = stripLocalePrefix(initialPath);
  if (path !== "/" && !/^\/tools(?:\/|$)/.test(path)) return;
  // Report route and metric only. Query strings and user inputs are omitted.
  const send = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  send?.("event", "tool_web_vital", {
    metric_name: metric.name,
    metric_value: metric.name === "CLS" ? Math.round(metric.value * 1000) : Math.round(metric.value),
    metric_unit: metric.name === "CLS" ? "thousandths" : "ms",
    tool_path: path,
    page_locale: localeFromPathname(initialPath),
  });
}

export function ToolWebVitals() {
  useReportWebVitals(reportToolMetric);
  return null;
}
