import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import Link from "next/link";
import { ArrowRight, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { SalaryVerseWorkbench } from "@/components/salaryverse/salaryverse-workbench";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { YmylDisclaimer } from "@/components/seo/ymyl-disclaimer";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "SalaryVerse by ContentVerse — CTC to in-hand salary calculator, Old vs New tax regime comparator, EPF, EPS, Gratuity, FnF settlement, printable salary slip, and job offer comparison.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "SalaryVerse — CTC से इन-हैंड सैलरी, इनकम टैक्स, ग्रेच्युटी, PF और जॉब ऑफर तुलना"
      : "SalaryVerse — CTC to In-Hand Salary, Income Tax, Gratuity, EPF & Offer Comparison",
    description: isHi
      ? "FY 2025-26 और 2026-27 के अनुसार इन-हैंड सैलरी, नया बनाम पुराना टैक्स स्लैब, PF, ग्रेच्युटी, फुल एंड फाइनल सेटलमेंट और जॉब ऑफर की तुलना करें।"
      : PAGE_DESC,
    path: withLocalePrefix("/salaryverse", locale),
    locale,
    alternates: buildHreflangAlternates("/salaryverse"),
    keywords: [
      "SalaryVerse",
      "ctc to in hand salary calculator india",
      "salary hike calculator",
      "gratuity calculator",
      "epf calculator",
      "job offer comparison india",
      "old vs new tax regime",
    ],
  });
}

export default async function SalaryVersePage() {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  const hubJsonLd = toolHubCollectionJsonLd({
    name: "SalaryVerse — Indian Salary, Tax & HR Calculators",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/salaryverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: [
      { name: "CTC & Salary Breakup", url: `${SITE.url}/tools/finance/ctc-salary-breakup` },
      { name: "Salary Hike Calculator", url: `${SITE.url}/tools/finance/salary-hike` },
      { name: "Gratuity Calculator", url: `${SITE.url}/tools/finance/gratuity` },
    ],
  });
  const seoFaqs = HUB_SEO_GUIDES.salaryverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/salaryverse", locale)}`)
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
            <Wallet className="h-3.5 w-3.5 text-emerald-500" />
            {isHi ? "भारतीय वेतन और कर कैलकुलेटर" : "Indian Salary, Tax & HR Studio"}
          </Badge>
          <Badge variant="outline">FY 2024-25 · FY 2025-26 · FY 2026-27</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          SalaryVerse — {isHi ? "CTC से इन-हैंड सैलरी, टैक्स और ऑफर तुलना" : "CTC to In-Hand, Tax Comparator & Job Offer Studio"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "वित्तीय वर्ष के अनुसार नया बनाम पुराना इनकम टैक्स, EPF/EPS, राज्य-वार प्रोफेशनल टैक्स, फुल एंड फाइनल सेटलमेंट, सैलरी स्लिप और दो जॉब ऑफर्स की स्पष्ट तुलना करें।"
            : "Versioned Indian statutory rules for CTC breakup, Old vs New tax regime, state-wise Professional Tax, EPF/EPS, Full & Final settlement, printable salary slips, and visual Job Offer comparisons."}
        </p>
        <ToolWorkspaceActions path="/salaryverse" />
      </header>
      <ToolVisitorCount name="SalaryVerse" path="/salaryverse" />
      <ToolSearchPerformance path={withLocalePrefix("/salaryverse", locale)} />

      <SalaryVerseWorkbench />

      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Related Finance &amp; HR Calculators</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Salary Hike Calculator", href: "/tools/finance/salary-hike", desc: "Compute new CTC and raise percentage." },
            { title: "HRA Exemption Calculator", href: "/tools/finance/hra-exemption", desc: "Calculate Section 10(13A) HRA exemption." },
            { title: "Gratuity & EPF", href: "/tools/finance/gratuity", desc: "Statutory 15/26 gratuity & EPF growth." },
            { title: "Bonus & Overtime", href: "/tools/finance/bonus-overtime", desc: "Calculate annual bonus and overtime wages." },
            { title: "Leave Encashment", href: "/tools/finance/leave-encashment", desc: "Estimate leave encashment payout." },
            { title: "Notice Period Buyout", href: "/tools/finance/notice-period-buyout", desc: "Calculate notice period recovery/buyout." },
            { title: "NPS & Retirement", href: "/tools/finance/nps", desc: "Plan NPS corpus, annuity & retirement." },
            { title: "Working Days & MoneyVerse", href: "/tools/india/date-working-days", desc: "Working days count & expense tracker." },
          ].map((c) => (
            <Link key={c.href} href={withLocalePrefix(c.href, locale)} className="group block">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base group-hover:text-primary">
                    <span>{c.title}</span>
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </CardTitle>
                  <CardDescription>{c.desc}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.salaryverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <YmylDisclaimer kind={HUB_SEO_GUIDES.salaryverse.ymylKind ?? "tax"} />

      <p className="rounded-xl border bg-muted/20 p-4 text-xs text-muted-foreground">
        Disclaimer: SalaryVerse outputs are educational estimates based on versioned statutory slabs (verified 2026-12-10 against{" "}
        <a href="https://www.incometax.gov.in/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">incometax.gov.in</a> &amp;{" "}
        <a href="https://www.epfindia.gov.in/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">epfindia.gov.in</a>). Actual payslips and TDS depend on employer salary structure, surcharge/rebates, and declarations.
      </p>
      <VerseHubContinue current="/salaryverse" />
    </div>
  );
}
