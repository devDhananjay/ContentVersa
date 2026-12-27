"use client";

import dynamic from "next/dynamic";
import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import type { FinanceRuleVersion } from "@/lib/tools/finance-rules";
import { financeToolsMap } from "@/lib/tools/finance-tools";
import { Global500ToolRenderer } from "@/components/tools/global500-tool-renderer";
import { global1000FinanceCalcMap } from "@/lib/tools/packs/global1000/finance";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { RenderGlobal3000Tool } from "@/components/tools/global3000/render-g3000-tool";

const Global1000FinanceRenderer = dynamic(
  () => import("@/components/tools/global1000/finance-renderer"),
  { ssr: false }
);

export function FinanceCalcClient({ slug, rules }: { slug: string; rules?: FinanceRuleVersion }) {
  const tool = financeToolsMap.get(slug);
  if (!tool) {
    if (global1000FinanceCalcMap.has(slug)) return <Global1000FinanceRenderer slug={slug} />;
    const g3000 = getGlobal3000Meta(slug, "finance");
    if (g3000) return <RenderGlobal3000Tool slug={slug} packId={g3000.packId} />;
    return <Global500ToolRenderer slug={slug} />;
  }
  const initialOverrides: Record<string, string | number | boolean> | undefined = rules
    ? slug === "esi"
      ? { ceiling: rules.esiWageCeilingMonthly }
      : slug === "sukanya-samriddhi"
        ? { rate: rules.sukanyaDefaultRatePct }
        : undefined
    : undefined;
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} rules={rules} initialOverrides={initialOverrides} />;
}
