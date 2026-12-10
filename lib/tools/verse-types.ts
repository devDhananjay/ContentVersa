import type { YmylKind } from "@/lib/seo/ymyl";

export type VerseHubSlug =
  | "finance"
  | "business"
  | "education"
  | "developer"
  | "seo"
  | "india"
  | "lifestyle"
  | "social"
  | "media";

export type CalcFieldType = "number" | "select" | "date" | "text" | "checkbox";

export interface CalcField {
  id: string;
  label: string;
  type: CalcFieldType;
  defaultValue: string | number | boolean;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  slider?: boolean;
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
  help?: string;
}

export interface CalcMetric {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface CalcChartBar {
  label: string;
  value: number;
  formatted: string;
  colorClass?: string;
}

export interface CalcSchedule {
  headers: string[];
  rows: Array<Array<string | number>>;
}

export interface CalcOutput {
  metrics: CalcMetric[];
  breakdown?: Array<{ label: string; value: string }>;
  chart?: CalcChartBar[];
  schedule?: CalcSchedule;
  note?: string;
  error?: string;
}

export interface VerseToolMeta {
  slug: string;
  hub: VerseHubSlug;
  title: string;
  description: string;
  keywords: string[];
  processing?: "browser" | "server";
  adEligible?: boolean;
  ymylKind?: YmylKind;
  formula?: string;
  assumptions?: string[];
  examples?: Array<{ title: string; body: string }>;
  faqs?: Array<{ q: string; a: string }>;
  sources?: Array<{ label: string; href: string }>;
  lastUpdated: string;
  disclaimer?: string;
}

export interface CalcToolDef extends VerseToolMeta {
  fields: CalcField[];
  compute: (values: Record<string, string | number | boolean>, rules?: import("./finance-rules").FinanceRuleVersion) => CalcOutput;
}
