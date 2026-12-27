import type { CalcField, CalcMetric, CalcOutput, CalcToolDef, VerseHubSlug } from "../../verse-types";
import type { InteractiveContext, InteractiveOutput, InteractiveToolDef } from "../../interactive-types";

export const G1000_UPDATED = "2026-12-26";

export function n(v: unknown, fallback = 0): number {
  const x = Number(v);
  return Number.isFinite(x) ? x : fallback;
}

export function s(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : v == null ? fallback : String(v);
}

export function b(v: unknown, fallback = false): boolean {
  return typeof v === "boolean" ? v : fallback;
}

export function parseSafeDate(v: unknown, fallback = "2026-12-26"): Date | null {
  const raw = s(v, fallback).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const d = new Date(`${raw}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function fmtNum(v: number, decimals = 2): string {
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function fmtUsd(v: number, decimals = 2): string {
  if (!Number.isFinite(v)) return "$0";
  return `$${v.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function fmtInr(v: number, decimals = 0): string {
  if (!Number.isFinite(v)) return "₹0";
  const rounded = Math.round(v * 10 ** decimals) / 10 ** decimals;
  return `₹${rounded.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function fmtPct(v: number, decimals = 2): string {
  if (!Number.isFinite(v)) return "0%";
  return `${fmtNum(v, decimals)}%`;
}

export type G1000CalcResult =
  | CalcOutput
  | {
      primary: { label: string; value: string | number; hint?: string };
      metrics?: Array<{ label: string; value: string | number; highlight?: boolean }>;
      note?: string;
    };

export function calcDef(spec: {
  slug: string;
  hub: VerseHubSlug;
  title: string;
  description: string;
  keywords: string[];
  fields: CalcField[];
  compute: (values: Record<string, string | number | boolean>) => G1000CalcResult;
  formula?: string;
  disclaimer?: string;
}): CalcToolDef {
  return {
    ...spec,
    compute: (values) => {
      const out = spec.compute(values);
      if ("primary" in out) {
        const metrics: CalcMetric[] = [
          { label: out.primary.label, value: String(out.primary.value), highlight: true },
          ...(out.metrics ?? []).map((m) => ({ label: m.label, value: String(m.value), highlight: m.highlight })),
        ];
        return {
          metrics,
          note: out.note ?? out.primary.hint,
        };
      }
      return out;
    },
    processing: "browser",
    lastUpdated: G1000_UPDATED,
  };
}

export type G1000InterResult =
  | Omit<InteractiveOutput, "metrics"> & {
      metrics?: Array<{ label: string; value: string | number; highlight?: boolean }>;
    };

export function interDef(
  spec: Omit<InteractiveToolDef, "kind" | "lastUpdated" | "processing" | "process"> & {
    process: (ctx: InteractiveContext) => G1000InterResult | Promise<G1000InterResult>;
  }
): InteractiveToolDef {
  return {
    ...spec,
    process: async (ctx) => {
      const out = await spec.process(ctx);
      if (!out.metrics) return out as InteractiveOutput;
      return {
        ...out,
        metrics: out.metrics.map((m) => ({
          label: m.label,
          value: String(m.value),
          highlight: m.highlight,
        })),
      };
    },
    kind: "interactive",
    processing: "browser",
    lastUpdated: G1000_UPDATED,
  };
}

export function numField(
  id: string,
  label: string,
  defaultValue: number,
  opts?: { min?: number; max?: number; step?: number; unit?: string; help?: string }
): Omit<CalcField, "type"> & { type: "number" } {
  return {
    id,
    label,
    type: "number",
    defaultValue,
    ...opts,
  };
}

export function selField(
  id: string,
  label: string,
  defaultValue: string,
  options: Array<{ label: string; value: string }>,
  help?: string
): Omit<CalcField, "type"> & { type: "select" } {
  return {
    id,
    label,
    type: "select",
    defaultValue,
    options,
    help,
  };
}

export function txtField(
  id: string,
  label: string,
  defaultValue: string,
  placeholder?: string,
  help?: string
): Omit<CalcField, "type"> & { type: "text" } {
  return {
    id,
    label,
    type: "text",
    defaultValue,
    placeholder,
    help,
  };
}

export function chkField(
  id: string,
  label: string,
  defaultValue: boolean,
  help?: string
): Omit<CalcField, "type"> & { type: "checkbox" } {
  return {
    id,
    label,
    type: "checkbox",
    defaultValue,
    help,
  };
}

/** Simple SVG bar chart generator for interactive/visual tools */
export function svgBarChart(
  items: Array<{ label: string; value: number; color?: string }>,
  width = 480,
  height = 180
): string {
  const maxVal = Math.max(1, ...items.map((i) => Math.abs(i.value)));
  const barH = Math.max(18, Math.floor((height - 20) / Math.max(1, items.length)) - 8);
  const rows = items
    .slice(0, 8)
    .map((item, idx) => {
      const y = 12 + idx * (barH + 8);
      const barW = Math.max(4, Math.round((Math.abs(item.value) / maxVal) * (width - 180)));
      const fill = item.color ?? "#6366f1";
      const safeLabel = item.label.replace(/[<>&"]/g, "");
      return `<text x="8" y="${y + barH * 0.72}" font-size="12" fill="currentColor" font-family="system-ui,sans-serif">${safeLabel}</text>
<rect x="130" y="${y}" width="${barW}" height="${barH}" rx="4" fill="${fill}" opacity="0.88" />
<text x="${136 + barW}" y="${y + barH * 0.72}" font-size="11" fill="currentColor" font-family="system-ui,sans-serif">${fmtNum(item.value, 2)}</text>`;
    })
    .join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${Math.max(height, items.length * (barH + 8) + 20)}" class="w-full h-auto text-foreground">${rows}</svg>`;
}
