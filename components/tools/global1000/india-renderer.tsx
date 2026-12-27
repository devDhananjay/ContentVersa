"use client";

import { RenderGlobal1000Tool } from "./render-hub-tool";
import { global1000IndiaCalc } from "@/lib/tools/packs/global1000/india";

const indiaMap = new Map(global1000IndiaCalc.map((t) => [t.slug, t]));

export default function Global1000IndiaRenderer({ slug }: { slug: string }) {
  return <RenderGlobal1000Tool slug={slug} calcMap={indiaMap} />;
}
