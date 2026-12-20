import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { ExamVerseWorkbench } from "@/components/examverse/examverse-workbench";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "ExamVerse by ContentVerse — Negative marking & score calculator, SGPA/CGPA, exam age eligibility, Hindi & English typing speed test, subject mock tests, study planner, and scholarships.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "ExamVerse — परीक्षा स्कोर, आयु पात्रता, हिंदी-अंग्रेज़ी टाइपिंग टेस्ट और मॉक टेस्ट"
      : "ExamVerse — Exam Calculators, Hindi/English Typing Test, Mock Tests & Study Planner",
    description: isHi
      ? "निगेटिव मार्किंग स्कोर कैलकुलेटर, SGPA/CGPA, परीक्षा आयु पात्रता, हिंदी-अंग्रेज़ी टाइपिंग टेस्ट, मॉक टेस्ट, स्टडी प्लानर और छात्रवृत्ति खोजें।"
      : PAGE_DESC,
    path: withLocalePrefix("/examverse", locale),
    locale,
    alternates: buildHreflangAlternates("/examverse"),
    keywords: [
      "ExamVerse",
      "exam age calculator",
      "hindi typing test",
      "negative marking calculator",
      "cgpa to percentage",
      "ssc mock test free",
    ],
  });
}

export default async function ExamVersePage() {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";

  const hubJsonLd = toolHubCollectionJsonLd({
    name: "ExamVerse — Student & Competitive Exam Platform",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/examverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: [
      { name: "Exam Age Eligibility Calculator", url: `${SITE.url}/jobs/tools/exam-age-eligibility` },
      { name: "Typing Speed Test", url: `${SITE.url}/jobs/tools/typing-speed-test` },
      { name: "Exam Photo & Signature Desk", url: `${SITE.url}/tools/docverse/exam-documents` },
    ],
  });
  const seoFaqs = HUB_SEO_GUIDES.examverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/examverse", locale)}`)
    : null;
  const jsonLd = [...hubJsonLd, ...(faqLd ? [faqLd] : [])];

  return (
    <div className="container max-w-6xl space-y-10 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBack href={withLocalePrefix("/tools", locale)} label={isHi ? "सभी टूल्स" : "All Tools"} />

      <header className="tool-workspace-hero rounded-3xl border border-border/80 bg-card p-5 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <GraduationCap className="h-3.5 w-3.5 text-primary" />
            {isHi ? "छात्र और प्रतियोगी परीक्षा मंच" : "Students & Competitive Exams"}
          </Badge>
          <Badge variant="outline">SSC · UPSC · IBPS · RRB · NEET · JEE</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          ExamVerse — {isHi ? "परीक्षा कैलकुलेटर, टाइपिंग टेस्ट और मॉक अभ्यास" : "Exam Calculators, Typing Practice & Mock Tests"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "निगेटिव मार्किंग व स्कोर गणना, SGPA/CGPA, हिंदी और अंग्रेज़ी टाइपिंग अभ्यास, विषयवार मॉक टेस्ट, स्टडी प्लानर और डॉक्यूमेंट तैयारी टूल्स।"
            : "Calculate scores with negative marking, compute SGPA/CGPA, practice English & Hindi typing (Unicode/InScript/Remington), revise bookmarked & incorrect MCQs, and connect directly with Sarkari job notifications and DocumentVerse."}
        </p>
        <ToolWorkspaceActions path="/examverse" />
      </header>
      <ToolVisitorCount name="ExamVerse" path="/examverse" />
      <ToolSearchPerformance path={withLocalePrefix("/examverse", locale)} />

      <ExamVerseWorkbench />

      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Integrated Jobs, Results &amp; Education Tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Sarkari & Govt Jobs", href: "/jobs/govt", desc: "Verified recruitment notices & official apply links." },
            { title: "Exam Results Hub", href: "/results", desc: "Board & competitive exam result portals." },
            { title: "Exam Document Desk", href: "/tools/docverse/exam-documents", desc: "Prepare exam photo, signature & checklists." },
            { title: "Study & Education Hub", href: "/tools/education", desc: "Attendance, flashcards, scientific calc & school tools." },
          ].map((card) => (
            <Link key={card.href} href={withLocalePrefix(card.href, locale)} className="group block">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base group-hover:text-primary">
                    <span>{card.title}</span>
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </CardTitle>
                  <CardDescription>{card.desc}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.examverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <VerseHubContinue current="/examverse" />
    </div>
  );
}
