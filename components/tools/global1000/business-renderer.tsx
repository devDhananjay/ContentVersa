"use client";

import { RenderGlobal1000Tool } from "./render-hub-tool";
import { global1000BusinessCalc } from "@/lib/tools/packs/global1000/business";

const bizMap = new Map(global1000BusinessCalc.map((t) => [t.slug, t]));

export default function Global1000BusinessRenderer({ slug }: { slug: string }) {
  return <RenderGlobal1000Tool slug={slug} calcMap={bizMap} />;
}
