"use client";

import { RenderGlobal1000Tool } from "./render-hub-tool";
import { global1000SocialCalc, global1000SocialInteractive } from "@/lib/tools/packs/global1000/social";

const calcMap = new Map(global1000SocialCalc.map((t) => [t.slug, t]));
const interMap = new Map(global1000SocialInteractive.map((t) => [t.slug, t]));

export default function Global1000SocialRenderer({ slug }: { slug: string }) {
  return <RenderGlobal1000Tool slug={slug} calcMap={calcMap} interactiveMap={interMap} />;
}
