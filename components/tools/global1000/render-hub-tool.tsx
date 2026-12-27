"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { InteractiveUtilityWorkbench } from "@/components/tools/interactive-utility-workbench";
import type { CalcToolDef } from "@/lib/tools/verse-types";
import type { InteractiveToolDef } from "@/lib/tools/interactive-types";

export function RenderGlobal1000Tool({
  slug,
  calcMap,
  interactiveMap,
}: {
  slug: string;
  calcMap?: Map<string, CalcToolDef>;
  interactiveMap?: Map<string, InteractiveToolDef>;
}) {
  const calc = calcMap?.get(slug);
  if (calc) {
    return (
      <CalculatorWorkbench
        toolSlug={slug}
        title={calc.title}
        fields={calc.fields}
        compute={calc.compute}
      />
    );
  }
  const inter = interactiveMap?.get(slug);
  if (inter) {
    return <InteractiveUtilityWorkbench tool={inter} />;
  }
  return null;
}
