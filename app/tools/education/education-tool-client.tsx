"use client";

import { useLocale } from "@/components/i18n/use-dictionary";
import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { ATTENDANCE_HI, calculateAttendanceHindi, educationCalcMap, hindiAttendanceFields } from "@/lib/tools/education-tools";
import { SchoolDocMaker } from "./school-doc-maker";
import { SchoolErpEnquiry } from "./school-erp-enquiry";
import { ScientificUnitCalc } from "./scientific-calc";
import { StudyPlanner } from "./study-planner";

export function EducationToolClient({ slug }: { slug: string }) {
  const hi = useLocale() === "hi";
  if (slug === "study-exam-planner") return <StudyPlanner />;
  if (slug === "scientific-unit-calc") return <ScientificUnitCalc />;
  if (slug === "school-document-maker") return <SchoolDocMaker />;
  if (slug === "school-erp-enquiry") return <SchoolErpEnquiry />;
  const tool = educationCalcMap.get(slug);
  if (!tool) return null;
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
