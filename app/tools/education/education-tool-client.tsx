"use client";

import dynamic from "next/dynamic";
import { useLocale } from "@/components/i18n/use-dictionary";
import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { ATTENDANCE_HI, calculateAttendanceHindi, educationCalcMap, hindiAttendanceFields } from "@/lib/tools/education-tools";
import { SchoolDocMaker } from "./school-doc-maker";
import { SchoolErpEnquiry } from "./school-erp-enquiry";
import { ScientificUnitCalc } from "./scientific-calc";
import { StudyPlanner } from "./study-planner";
import { Global500ToolRenderer } from "@/components/tools/global500-tool-renderer";
import { global1000EducationCalc } from "@/lib/tools/packs/global1000/education";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { RenderGlobal3000Tool } from "@/components/tools/global3000/render-g3000-tool";

const Global1000EducationRenderer = dynamic(
  () => import("@/components/tools/global1000/education-renderer"),
  { ssr: false }
);
const g1000EduSlugs = new Set(global1000EducationCalc.map((t) => t.slug));

export function EducationToolClient({ slug }: { slug: string }) {
  const hi = useLocale() === "hi";
  if (slug === "study-exam-planner") return <StudyPlanner />;
  if (slug === "scientific-unit-calc") return <ScientificUnitCalc />;
  if (slug === "school-document-maker") return <SchoolDocMaker />;
  if (slug === "school-erp-enquiry") return <SchoolErpEnquiry />;
  const tool = educationCalcMap.get(slug);
  if (!tool) {
    if (g1000EduSlugs.has(slug)) return <Global1000EducationRenderer slug={slug} />;
    const g3000 = getGlobal3000Meta(slug, "education");
    if (g3000) return <RenderGlobal3000Tool slug={slug} packId={g3000.packId} />;
    return <Global500ToolRenderer slug={slug} />;
  }
  if (hi && slug === "attendance-calculator") {
    return (
      <CalculatorWorkbench
        toolSlug={slug}
        title={tool.title}
        locale="hi"
        resultTitle={ATTENDANCE_HI.title}
        fields={hindiAttendanceFields}
        compute={calculateAttendanceHindi}
      />
    );
  }
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
