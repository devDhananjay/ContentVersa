"use client";

import { CalculatorWorkbench } from "@/components/tools/calculator-workbench";
import { jobCalcMap } from "@/lib/tools/job-tools";
import { PracticeQuiz } from "./practice-quiz";
import { TypingTest } from "./typing-test";

export function JobToolClient({ slug }: { slug: string }) {
  if (slug === "typing-speed-test") return <TypingTest />;
  if (slug === "practice-quiz-interview") return <PracticeQuiz />;
  const tool = jobCalcMap.get(slug);
  if (!tool) return null;
  return <CalculatorWorkbench toolSlug={slug} title={tool.title} fields={tool.fields} compute={tool.compute} />;
}
