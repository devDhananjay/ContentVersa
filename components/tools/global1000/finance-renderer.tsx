"use client";

import { RenderGlobal1000Tool } from "./render-hub-tool";
import { global1000FinanceCalcMap } from "@/lib/tools/packs/global1000/finance";

export default function Global1000FinanceRenderer({ slug }: { slug: string }) {
  return <RenderGlobal1000Tool slug={slug} calcMap={global1000FinanceCalcMap} />;
}
