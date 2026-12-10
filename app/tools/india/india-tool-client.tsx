"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { indiaCalcMap } from "@/lib/tools/india-tools";
import { GovtServicesGuide } from "./govt-services-guide";

export function IndiaToolClient({ slug }: { slug: string }) {
  if (slug === "govt-services-guide") return <GovtServicesGuide />;
  const tool = indiaCalcMap.get(slug);
  if (!tool) return null;
  return <CalculatorWorkbench title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
