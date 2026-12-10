"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { lifestyleCalcMap } from "@/lib/tools/lifestyle-tools";
import { ClockTimerWorkbench } from "./clock-timer-workbench";

export function LifestyleToolClient({ slug }: { slug: string }) {
  if (slug === "clock-timer-timezone") return <ClockTimerWorkbench />;
  const tool = lifestyleCalcMap.get(slug);
  if (!tool) return null;
  return <CalculatorWorkbench title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
