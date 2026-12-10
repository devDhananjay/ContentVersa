import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { allJobToolsMeta, JOB_TOOLS_PATH } from "@/lib/tools/job-tools";

export const metadata = buildMetadata({
  title: "JobVerse Career Tools | Exam Age Calculator, Typing Test & Salary Compare",
  description: "Free career and govt exam tools: age relaxation eligibility calculator, typing speed WPM test, job offer comparison, English grammar quiz and JobPilot resume tools.",
  path: JOB_TOOLS_PATH,
  keywords: ["exam age eligibility calculator", "typing speed test WPM", "job salary comparison"],
});

export default function JobToolsHubPage() {
  return (
    <VerseHubPage
      title="JobVerse Career & Exam Tools"
      description="Tools for govt exam aspirants and job seekers — independent information platform, not affiliated with any government agency."
      basePath={JOB_TOOLS_PATH}
      tools={allJobToolsMeta}
      extraLinks={[
        { title: "JobPilot Resume & Tracker", path: "/jobpilot", description: "ATS resume checks, cover letters & application tracker" },
        { title: "Exam Application Desk (CDS I & NDA I 2027)", path: "/tools/docverse/exam-documents", description: "Official checklist, calendar reminder, UPSC/SSC photo & signature presets (EN/HI)" },
        { title: "Job & Exam Deadline Alerts", path: "/tools/alerts", description: "Optional explicit-consent email alerts" },
      ]}
    />
  );
}
