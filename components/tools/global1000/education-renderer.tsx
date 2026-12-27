"use client";

import { RenderGlobal1000Tool } from "./render-hub-tool";
import { global1000EducationCalc } from "@/lib/tools/packs/global1000/education";

const eduMap = new Map(global1000EducationCalc.map((t) => [t.slug, t]));

export default function Global1000EducationRenderer({ slug }: { slug: string }) {
  return <RenderGlobal1000Tool slug={slug} calcMap={eduMap} />;
}
