"use client";

import dynamic from "next/dynamic";
import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { indiaCalcMap } from "@/lib/tools/india-tools";
import { GovtServicesGuide } from "./govt-services-guide";
import { SunriseAqiTool } from "@/components/tools/sunrise-aqi-tool";
import { Global500ToolRenderer } from "@/components/tools/global500-tool-renderer";
import { global1000IndiaCalc } from "@/lib/tools/packs/global1000/india";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { RenderGlobal3000Tool } from "@/components/tools/global3000/render-g3000-tool";

const Global1000IndiaRenderer = dynamic(
  () => import("@/components/tools/global1000/india-renderer"),
  { ssr: false }
);
const g1000IndiaSlugs = new Set(global1000IndiaCalc.map((t) => t.slug));

export function IndiaToolClient({ slug }: { slug: string }) {
  if (slug === "govt-services-guide") return <GovtServicesGuide />;
  if (slug === "sunrise-sunset-aqi") return <SunriseAqiTool />;
  const tool = indiaCalcMap.get(slug);
  if (!tool) {
    if (g1000IndiaSlugs.has(slug)) return <Global1000IndiaRenderer slug={slug} />;
    const g3000 = getGlobal3000Meta(slug, "india");
    if (g3000) return <RenderGlobal3000Tool slug={slug} packId={g3000.packId} />;
    return <Global500ToolRenderer slug={slug} />;
  }
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
