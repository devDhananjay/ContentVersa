import type { Metadata } from "next";
import { PageBack } from "@/components/site/page-back";
import { buildMetadata } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site-contact";

export const metadata: Metadata = buildMetadata({
  title: "Disclaimer — ContentVerse India",
  description:
    "Editorial, financial, tax, examination, and health calculation disclaimers for ContentVerse India.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <main className="container max-w-3xl py-12 space-y-6">
      <PageBack href="/" label="Home" />
      <header className="space-y-2 border-b pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Legal</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Disclaimer</h1>
        <p className="text-xs text-muted-foreground">Last updated: December 2026</p>
      </header>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          All calculators, converters, tax estimators, salary breakdowns, gold/silver rate indicators, exam eligibility checkers, and articles published on ContentVerse India (contentverse.co.in) are provided for general informational and educational purposes only.
        </p>
        <p>
          <strong className="text-foreground">Financial &amp; Tax Tools:</strong> Results depend on user-supplied inputs and statutory assumptions. They do not constitute investment, tax, or legal advice. Verify final figures with a Chartered Accountant, SEBI-registered adviser, or official Income Tax / EPFO / bank portals before acting.
        </p>
        <p>
          <strong className="text-foreground">Government Exams &amp; Schemes:</strong> ContentVerse India is an independent digital utility platform and is not affiliated with SSC, UPSC, IBPS, NTA, Railways, or any Central/State government body. Always verify dates, fees, and photo/signature specifications on the official notification PDF.
        </p>
        <p>
          <strong className="text-foreground">Contact:</strong> For corrections or clarifications, write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">{CONTACT_EMAIL}</a>.
        </p>
      </div>
    </main>
  );
}
