"use client";

import { GoldBillChecker } from "@/components/goldverse/gold-bill-checker";
import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { goldCalcMap } from "@/lib/tools/gold-tools";

export function GoldCalcClient({ slug }: { slug: string }) {
  if (slug === "jewellery-price-bill") {
    return <GoldBillChecker initialMode="bill" />;
  }
  if (slug === "compare-jeweller-quotes") {
    return <GoldBillChecker initialMode="compare" />;
  }
  const tool = goldCalcMap.get(slug);
  if (!tool) return null;
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
