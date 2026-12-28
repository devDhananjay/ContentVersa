import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, FileUser } from "lucide-react";
import { ResumeMaker } from "@/components/document-builders/resume-maker";
import { PageBack } from "@/components/site/page-back";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import { InlineDisplayAd } from "@/components/ads/inline-display-ad";
import { MultiplexAd } from "@/components/ads/multiplex-ad";
import { ToolGuideLayout } from "@/components/tools/tool-guide-layout";
import { getAdDensity } from "@/lib/ads/density";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { buildMetadata, SITE, utilityToolJsonLd } from "@/lib/seo";
import { RESUME_MAKER_PATH } from "@/lib/tools/document-builders";

const title = "Resume Maker & ATS Checker";
const description = "Create a resume online with four single-column CV templates. Preview your resume, check ATS readiness and job keywords, then sign in free to download a PDF or text file.";
export const metadata: Metadata = buildMetadata({
  title: "Free Resume Maker with PDF Templates & ATS Checker",
  description,
  path: RESUME_MAKER_PATH,
  keywords: ["resume maker", "CV maker", "ATS checker", "resume templates", "ATS-friendly resume", "fresher resume"],
});

export default function ResumeMakerPage() {
  const structured = utilityToolJsonLd({ name: title, description, url: SITE.url + RESUME_MAKER_PATH, hubTitle: "All tools", hubUrl: SITE.url + "/tools/all" });
  const fullGuideAds = getAdDensity() !== "minimal";
  return (
    <div className="container max-w-6xl space-y-6 py-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      <PageBack href="/tools/all" label="All tools" />
      <ToolWorkspaceHeader title={title} description={description} category="Career tools" icon={<FileUser />} path={RESUME_MAKER_PATH} visitorPath={RESUME_MAKER_PATH}
        detail="Fill in the form and review suggestions in this tab. Your CV details are not uploaded by the builder." />
      <ResumeMaker />
      <BandAd slotKey="horizontal" placement="resume-after-builder" />
      <ToolGuideLayout rail={fullGuideAds}>
        <section aria-labelledby="resume-format" className="space-y-4 rounded-[1.75rem] border border-[#e5d9c7] bg-card p-5 shadow-[0_14px_40px_-28px_rgba(73,52,28,0.28)] sm:p-6 dark:border-white/10 dark:shadow-[0_14px_40px_-28px_rgba(0,0,0,0.75)]">
          <h2 id="resume-format" className="flex items-center gap-2.5 font-display text-2xl font-semibold">
            <BookOpen className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>How to make an ATS-friendly resume</span>
          </h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Start with your name, contact details and target role. Choose Professional, Executive, Editorial or Compact to see your resume in a single-column layout.</li>
            <li>Add your education, skills and most relevant experience. For a fresher resume, include internships, coursework or projects. Describe the result of each contribution, with a number when you can substantiate it.</li>
            <li>Paste the job description into the ATS check. Review suggested improvements and add missing keywords where they accurately describe your experience.</li>
            <li>Create a free account or sign in. Download the PDF with selectable text or use the plain-text file for applications that ask you to paste a resume.</li>
          </ol>
        </section>
        {fullGuideAds && <InlineDisplayAd placement="tool-guide-break" />}
        <section className="space-y-3 rounded-2xl border bg-card p-5 sm:p-6">
          <h3 className="font-semibold">What the ATS readiness score checks</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">The score checks how complete your resume is. Keyword matching compares your text with the job description or the requirements you enter. Employers use their own screening criteria, so use the score as an editing checklist.</p>
        </section>
      </ToolGuideLayout>
      <HubAdSense className="!px-0" />
      <div className="py-3"><Link className="inline-flex items-center gap-2 text-sm font-semibold hover:underline" href="/jobpilot">Open HirePilot <ArrowRight className="size-4" /></Link></div>
      {fullGuideAds && <BandAd compact placement="tool-mobile-after-guide" className="xl:hidden" />}
      <p className="text-sm text-muted-foreground">Before sending your CV, copy a line from the exported PDF into a plain-text editor to check that it remains selectable.</p>
      {fullGuideAds && <MultiplexAd />}
    </div>
  );
}
