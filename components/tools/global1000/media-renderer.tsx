"use client";

import { RenderGlobal1000Tool } from "./render-hub-tool";
import { global1000MediaCalc, global1000MediaInteractive } from "@/lib/tools/packs/global1000/media";

const calcMap = new Map(global1000MediaCalc.map((t) => [t.slug, t]));
const interMap = new Map(global1000MediaInteractive.map((t) => [t.slug, t]));

export default function Global1000MediaRenderer({ slug }: { slug: string }) {
  return <RenderGlobal1000Tool slug={slug} calcMap={calcMap} interactiveMap={interMap} />;
}
