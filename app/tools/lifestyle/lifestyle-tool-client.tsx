"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { lifestyleCalcMap } from "@/lib/tools/lifestyle-tools";
import {
  DailyPlannerTodoTool,
  OnlineNotepadTool,
  SmartCalculatorTool,
} from "@/components/daily/daily-workspace-tools";
import { WellnessTrackersTool } from "@/components/health/wellness-trackers";
import { ClockTimerWorkbench } from "./clock-timer-workbench";

export function LifestyleToolClient({ slug }: { slug: string }) {
  if (slug === "online-notepad") return <OnlineNotepadTool />;
  if (slug === "smart-calculator") return <SmartCalculatorTool />;
  if (slug === "daily-planner-todo") return <DailyPlannerTodoTool />;
  if (slug === "clock-timer-timezone") return <ClockTimerWorkbench />;
  if (slug === "wellness-trackers") return <WellnessTrackersTool />;
  const tool = lifestyleCalcMap.get(slug);
  if (!tool) return null;
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
