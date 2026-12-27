"use client";

import dynamic from "next/dynamic";
import { DesignCssWorkbench } from "./design-css-workbench";
import { DevExtraToolsWorkbench } from "./dev-extra-tools";
import { EncodingHashWorkbench } from "./encoding-hash-workbench";
import { JsonDataWorkbench } from "./json-data-workbench";
import { ProgrammingWorkbench } from "./programming-workbench";
import { Global500ToolRenderer } from "@/components/tools/global500-tool-renderer";
import { global1000DeveloperCalcMap, global1000DeveloperInterMap } from "@/lib/tools/packs/global1000/developer";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { RenderGlobal3000Tool } from "@/components/tools/global3000/render-g3000-tool";

const Global1000DeveloperRenderer = dynamic(
  () => import("@/components/tools/global1000/developer-renderer"),
  { ssr: false }
);

export function DevToolClient({ slug }: { slug: string }) {
  if (slug === "json-tools") return <JsonDataWorkbench />;
  if (slug === "encoding-hash-tools") return <EncodingHashWorkbench />;
  if (slug === "programming-tools") return <ProgrammingWorkbench />;
  if (slug === "design-css-tools") return <DesignCssWorkbench />;
  if (slug === "security-diff-sandbox") return <DevExtraToolsWorkbench />;
  if (global1000DeveloperCalcMap.has(slug) || global1000DeveloperInterMap.has(slug)) {
    return <Global1000DeveloperRenderer slug={slug} />;
  }
  const g3000 = getGlobal3000Meta(slug, "developer");
  if (g3000) return <RenderGlobal3000Tool slug={slug} packId={g3000.packId} />;
  return <Global500ToolRenderer slug={slug} />;
}
