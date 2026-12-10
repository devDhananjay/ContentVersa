"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { goldCalcMap } from "@/lib/tools/gold-tools";

export function GoldCalcClient({ slug }: { slug: string }) {
  const tool = goldCalcMap.get(slug);
  if (!tool) return null;
  return <CalculatorWorkbench title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
