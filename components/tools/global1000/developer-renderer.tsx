"use client";

import { RenderGlobal1000Tool } from "./render-hub-tool";
import { global1000DeveloperCalcMap, global1000DeveloperInterMap } from "@/lib/tools/packs/global1000/developer";

export default function Global1000DeveloperRenderer({ slug }: { slug: string }) {
  return (
    <RenderGlobal1000Tool
      slug={slug}
      calcMap={global1000DeveloperCalcMap}
      interactiveMap={global1000DeveloperInterMap}
    />
  );
}
