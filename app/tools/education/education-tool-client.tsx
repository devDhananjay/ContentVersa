"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { educationCalcMap } from "@/lib/tools/education-tools";
import { SchoolDocMaker } from "./school-doc-maker";
import { SchoolErpEnquiry } from "./school-erp-enquiry";
import { ScientificUnitCalc } from "./scientific-calc";
import { StudyPlanner } from "./study-planner";

export function EducationToolClient({ slug }: { slug: string }) {
  if (slug === "study-exam-planner") return <StudyPlanner />;
  if (slug === "scientific-unit-calc") return <ScientificUnitCalc />;
  if (slug === "school-document-maker") return <SchoolDocMaker />;
  if (slug === "school-erp-enquiry") return <SchoolErpEnquiry />;
  const tool = educationCalcMap.get(slug);
  if (!tool) return null;
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
