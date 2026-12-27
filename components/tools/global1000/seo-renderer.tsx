"use client";

import { RenderGlobal1000Tool } from "./render-hub-tool";
import { global1000SeoCalc, global1000SeoInteractive } from "@/lib/tools/packs/global1000/seo";

const calcMap = new Map(global1000SeoCalc.map((t) => [t.slug, t]));
const interMap = new Map(global1000SeoInteractive.map((t) => [t.slug, t]));

export default function Global1000SeoRenderer({ slug }: { slug: string }) {
  return <RenderGlobal1000Tool slug={slug} calcMap={calcMap} interactiveMap={interMap} />;
}
