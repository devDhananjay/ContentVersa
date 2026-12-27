"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { InteractiveUtilityWorkbench } from "@/components/tools/interactive-utility-workbench";
import { global500CalcMap, global500InteractiveMap } from "@/lib/tools/packs/global500";

export function Global500ToolRenderer({ slug }: { slug: string }) {
  const calc = global500CalcMap.get(slug);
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
  const inter = global500InteractiveMap.get(slug);
  if (inter) {
    return <InteractiveUtilityWorkbench tool={inter} />;
  }
  return null;
}
