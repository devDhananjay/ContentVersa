import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { allEducationToolsMeta, EDUCATION_TOOLS_PATH, existingEducationLinks } from "@/lib/tools/education-tools";

export const metadata = buildMetadata({
  title: "EduVerse | Student, Teacher & School Tools India",
  description: "Free education utilities: CGPA to percentage, attendance calculator, study timetable, Pomodoro timer, flashcards, scientific calculator and school document PDF templates.",
  path: EDUCATION_TOOLS_PATH,
  keywords: ["EduVerse", "CGPA to percentage", "attendance calculator", "report card generator", "bonafide template"],
});

export default function EducationHubPage() {
  return (
    <VerseHubPage
      title="EduVerse — Student & Teacher Utilities"
      description="Academic calculators, study planners, scientific tools, and printable teacher/school document templates processed privately on your device."
      basePath={EDUCATION_TOOLS_PATH}
      tools={allEducationToolsMeta}
      extraLinks={existingEducationLinks}
    />
  );
}
