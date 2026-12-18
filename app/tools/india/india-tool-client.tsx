"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { indiaCalcMap } from "@/lib/tools/india-tools";
import { GovtServicesGuide } from "./govt-services-guide";
import { SunriseAqiTool } from "@/components/tools/sunrise-aqi-tool";

export function IndiaToolClient({ slug }: { slug: string }) {
  if (slug === "govt-services-guide") return <GovtServicesGuide />;
  if (slug === "sunrise-sunset-aqi") return <SunriseAqiTool />;
  const tool = indiaCalcMap.get(slug);
  if (!tool) return null;
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
