import type { CalcField, CalcToolDef, VerseHubSlug } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";

export const G500_UPDATED = "2026-12-26";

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

export function fmtInrGlobal(v: number, decimals = 0): string {
  if (!Number.isFinite(v)) return "₹0";
  return `₹${Math.round(v * 10 ** decimals / 10 ** decimals).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function calcDef(spec: {
  slug: string;
  hub: VerseHubSlug;
  title: string;
  description: string;
  keywords: string[];
  fields: CalcField[];
  compute: CalcToolDef["compute"];
  formula?: string;
  disclaimer?: string;
}): CalcToolDef {
  return {
    ...spec,
    processing: "browser",
    lastUpdated: G500_UPDATED,
  };
}

export function interDef(spec: Omit<InteractiveToolDef, "kind" | "lastUpdated" | "processing">): InteractiveToolDef {
  return {
    ...spec,
    kind: "interactive",
    processing: "browser",
    lastUpdated: G500_UPDATED,
  };
}

export function numField(
  id: string,
  label: string,
  defaultValue: number,
  opts?: { min?: number; max?: number; step?: number; unit?: string; help?: string }
): CalcField {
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
  options: Array<{ label: string; value: string }>
): CalcField {
  return {
    id,
    label,
    type: "select",
    defaultValue,
    options,
  };
}

export function dateField(id: string, label: string, defaultValue = "2026-01-01"): CalcField {
  return { id, label, type: "date", defaultValue };
}

export function textField(id: string, label: string, defaultValue = "", placeholder = ""): CalcField {
  return { id, label, type: "text", defaultValue, placeholder };
}

export function boolField(id: string, label: string, defaultValue = false): CalcField {
  return { id, label, type: "checkbox", defaultValue };
}
