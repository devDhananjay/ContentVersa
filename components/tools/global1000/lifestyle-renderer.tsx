"use client";

import { RenderGlobal1000Tool } from "./render-hub-tool";
import { global1000LifestyleCalcMap } from "@/lib/tools/packs/global1000/lifestyle";

export default function Global1000LifestyleRenderer({ slug }: { slug: string }) {
  return <RenderGlobal1000Tool slug={slug} calcMap={global1000LifestyleCalcMap} />;
}
