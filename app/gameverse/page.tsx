import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { Gamepad2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { GameVerseArcade } from "@/components/gameverse/gameverse-arcade";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "GameVerse by ContentVerse — Free daily India GK quiz, Cricket & Bollywood quizzes, English & Hindi word puzzles, Sudoku, 2048, Maths challenge, Memory match, and brain teasers.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "GameVerse — दैनिक भारत क्विज़, हिन्दी शब्द पहेली, सुडोकू, 2048 और दिमागी खेल"
      : "GameVerse — Free Daily India Quiz, Word Puzzles, Sudoku & Brain Games",
    description: isHi
      ? "मुफ़्त दैनिक जीके क्विज़, क्रिकेट व बॉलीवुड क्विज़, हिन्दी शब्द पहेली, सुडोकू, 2048 और गणित चुनौती खेलें।"
      : PAGE_DESC,
    path: withLocalePrefix("/gameverse", locale),
    locale,
    alternates: buildHreflangAlternates("/gameverse"),
    keywords: [
      "GameVerse",
      "daily india quiz",
      "hindi word puzzle",
      "free sudoku online",
      "2048 puzzle online",
      "cricket quiz india",
    ],
  });
}

export default async function GameVersePage() {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  const hubJsonLd = toolHubCollectionJsonLd({
    name: "GameVerse — Free Daily Games & Quizzes",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/gameverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: [
      { name: "Daily India & GK Trivia", url: `${SITE.url}/gameverse` },
      { name: "Typing Speed Challenge", url: `${SITE.url}/examverse` },
    ],
  });
  const seoFaqs = HUB_SEO_GUIDES.gameverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/gameverse", locale)}`)
    : null;
  const jsonLd = [...hubJsonLd, ...(faqLd ? [faqLd] : [])];

  return (
    <div className="container max-w-6xl space-y-8 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBack href={withLocalePrefix("/tools", locale)} label={isHi ? "सभी टूल्स" : "All Tools"} />

      <header className="tool-workspace-hero rounded-3xl border border-border/80 bg-card p-5 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Gamepad2 className="h-3.5 w-3.5 text-primary" />
            {isHi ? "मुफ़्त दैनिक खेल और क्विज़" : "100% Free Client-Side Games"}
          </Badge>
          <Badge variant="outline">No Gambling · No Real-Money Betting</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          GameVerse — {isHi ? "दैनिक क्विज़, पहेलियाँ और ब्रेन गेम्स" : "Daily India Quizzes, Word Puzzles & Brain Games"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "बिना लॉगिन के मुफ़्त में दैनिक भारत क्विज़, हिन्दी व अंग्रेज़ी शब्द पहेली, सुडोकू, 2048, मेमोरी गेम और गणित चुनौती खेलें व अपना स्कोर साझा करें।"
            : "Lightweight, family-friendly daily games built to run smoothly in your browser with streaks, achievement badges, and WhatsApp scorecards."}
        </p>
        <ToolWorkspaceActions path="/gameverse" />
      </header>
      <ToolVisitorCount name="GameVerse" path="/gameverse" />
      <ToolSearchPerformance path={withLocalePrefix("/gameverse", locale)} />

      <GameVerseArcade />

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.gameverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <VerseHubContinue current="/gameverse" />
    </div>
  );
}
