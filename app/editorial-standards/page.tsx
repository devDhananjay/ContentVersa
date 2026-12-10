import Link from "next/link";
import { PageBack } from "@/components/site/page-back";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Editorial Standards, Disclaimers & Processing Privacy",
  description: "ContentVerse India editorial, fact-checking, corrections, financial/medical disclaimers, advertising disclosure, copyright and document privacy policies.",
  path: "/editorial-standards",
  keywords: ["editorial policy", "fact checking policy", "financial disclaimer", "document processing privacy"],
});

const POLICIES = [
  {
    title: "Editorial & Fact-Checking Policy",
    body: "Original guides, calculators and exam preset references are reviewed against primary official sources (such as Income Tax India, RBI, SEBI, CBIC GST, UPSC, SSC and BIS) before publication. Guides clearly cite primary sources and review dates.",
  },
  {
    title: "Corrections Policy",
    body: "When statutory tax rules, exam cycles or factual details change, affected guides and presets are updated with a revised date. Readers can report inaccuracies through our Contact page for review.",
  },
  {
    title: "Financial & Tax Disclaimer",
    body: "MoneyVerse, BizVerse and GoldVerse calculators provide educational estimates based on user-entered assumptions and configured rule versions. ContentVerse India does not provide personalized investment, tax, legal or accounting advice and never guarantees returns.",
  },
  {
    title: "Medical & Wellness Disclaimer",
    body: "BMI, BMR, calorie and hydration tools under Lifestyle Utilities provide general educational estimates only and do not constitute medical advice, diagnosis or treatment.",
  },
  {
    title: "Advertising & Affiliate Disclosure",
    body: "ContentVerse India displays clearly labeled advertisements (including Google AdSense on eligible content pages) and may publish clearly disclosed sponsored articles or affiliate links. Commercial relationships never alter independent editorial conclusions, and ads are excluded from document upload/download controls.",
  },
  {
    title: "Copyright, Content Removal & User-Generated Content",
    body: "ContentVerse India respects intellectual property rights and does not authorize copied examination papers, scraped full-length news articles or pirated media. Valid takedown or correction requests can be submitted via Contact Us; user comments and submissions are subject to editorial moderation.",
  },
  {
    title: "Document Processing Privacy Information",
    body: "DocVerse, TextVerse, DeveloperVerse and School/Invoice PDF tools process images, PDFs and text locally in your browser wherever possible. Server-assisted text extraction (such as PDF text extraction) processes uploaded bytes transiently in memory without persistent document storage.",
  },
];

export default function EditorialStandardsPage() {
  return (
    <div className="container max-w-4xl space-y-8 py-8 md:py-10">
      <PageBack href="/tools" label="India Tools" />
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Editorial Standards, Disclaimers &amp; Trust Policies
        </h1>
        <p className="text-muted-foreground">
          How ContentVerse India verifies information, handles document privacy, and maintains advertising transparency.
        </p>
      </header>

      <div className="grid gap-4">
        {POLICIES.map((item) => (
          <Card key={item.title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground">
              {item.body}
            </CardContent>
          </Card>
        ))}
      </div>

      <nav className="flex flex-wrap gap-4 border-t pt-4 text-sm">
        <Link href="/about" className="text-primary hover:underline">About Us</Link>
        <Link href="/contact" className="text-primary hover:underline">Contact Us</Link>
        <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
        <Link href="/terms" className="text-primary hover:underline">Terms &amp; Conditions</Link>
        <Link href="/cookies" className="text-primary hover:underline">Cookie Policy</Link>
      </nav>
    </div>
  );
}
