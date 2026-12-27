"use client";

import dynamic from "next/dynamic";
import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { lifestyleCalcMap } from "@/lib/tools/lifestyle-tools";
import {
  DailyPlannerTodoTool,
  OnlineNotepadTool,
  SmartCalculatorTool,
} from "@/components/daily/daily-workspace-tools";
import { WellnessTrackersTool } from "@/components/health/wellness-trackers";
import { ClockTimerWorkbench } from "./clock-timer-workbench";
import { Global500ToolRenderer } from "@/components/tools/global500-tool-renderer";
import { global1000LifestyleCalcMap } from "@/lib/tools/packs/global1000/lifestyle";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { RenderGlobal3000Tool } from "@/components/tools/global3000/render-g3000-tool";

const Global1000LifestyleRenderer = dynamic(
  () => import("@/components/tools/global1000/lifestyle-renderer"),
  { ssr: false }
);

export function LifestyleToolClient({ slug }: { slug: string }) {
  if (slug === "online-notepad") return <OnlineNotepadTool />;
  if (slug === "smart-calculator") return <SmartCalculatorTool />;
  if (slug === "daily-planner-todo") return <DailyPlannerTodoTool />;
  if (slug === "clock-timer-timezone") return <ClockTimerWorkbench />;
  if (slug === "wellness-trackers") return <WellnessTrackersTool />;
  const tool = lifestyleCalcMap.get(slug);
  if (!tool) {
    if (global1000LifestyleCalcMap.has(slug)) return <Global1000LifestyleRenderer slug={slug} />;
    const g3000 = getGlobal3000Meta(slug, "lifestyle");
    if (g3000) return <RenderGlobal3000Tool slug={slug} packId={g3000.packId} />;
    return <Global500ToolRenderer slug={slug} />;
  }
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
