"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import type { FinanceRuleVersion } from "@/lib/tools/finance-rules";
import { financeToolsMap } from "@/lib/tools/finance-tools";

export function FinanceCalcClient({ slug, rules }: { slug: string; rules?: FinanceRuleVersion }) {
  const tool = financeToolsMap.get(slug);
  if (!tool) return null;
  const initialOverrides: Record<string, string | number | boolean> | undefined = rules
    ? slug === "esi"
      ? { ceiling: rules.esiWageCeilingMonthly }
      : slug === "sukanya-samriddhi"
        ? { rate: rules.sukanyaDefaultRatePct }
        : undefined
    : undefined;
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} rules={rules} initialOverrides={initialOverrides} />;
}
