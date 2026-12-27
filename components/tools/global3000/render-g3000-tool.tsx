"use client";

import * as React from "react";
import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { InteractiveUtilityWorkbench } from "@/components/tools/interactive-utility-workbench";
import { loadGlobal3000Pack } from "@/lib/tools/packs/global3000/pack-loader";
import type { CalcToolDef } from "@/lib/tools/verse-types";
import type { InteractiveToolDef } from "@/lib/tools/interactive-types";

export function RenderGlobal3000Tool({
  slug,
  packId,
}: {
  slug: string;
  packId: string;
}) {
  const [tool, setTool] = React.useState<CalcToolDef | InteractiveToolDef | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    setTool(null);
    setError(null);
    loadGlobal3000Pack(packId)
      .then((mod) => {
        if (!active) return;
        const found =
          mod.calc?.find((t) => t.slug === slug) ??
          mod.interactive?.find((t) => t.slug === slug) ??
          null;
        if (!found) {
          setError("Tool definition could not be loaded.");
          return;
        }
        setTool(found);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load tool.");
      });
    return () => {
      active = false;
    };
  }, [packId, slug]);

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (!tool) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card/60 p-8 text-sm text-muted-foreground animate-pulse">
        Loading tool workspace…
      </div>
    );
  }

  if ("kind" in tool && tool.kind === "interactive") {
    return <InteractiveUtilityWorkbench tool={tool as InteractiveToolDef} />;
  }

  const calcTool = tool as CalcToolDef;
  return (
    <CalculatorWorkbench
      toolSlug={slug}
      title={calcTool.title}
      fields={calcTool.fields}
      compute={calcTool.compute}
    />
  );
}
