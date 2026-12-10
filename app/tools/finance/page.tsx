import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { existingFinanceLinks, FINANCE_TOOLS_PATH, financeTools } from "@/lib/tools/finance-tools";

export const metadata = buildMetadata({
  title: "MoneyVerse Calculators | Salary, Investment, Loan & Tax Tools India",
  description: "Free India financial calculators: Step-Up SIP, SWP, XIRR, CAGR, NPS, Sukanya Samriddhi, FIRE, Gratuity, ESI, HRA, Capital Gains, Reverse GST and Loan Prepayment.",
  path: FINANCE_TOOLS_PATH,
  keywords: ["MoneyVerse calculators", "Step up SIP", "XIRR calculator", "NPS calculator", "HRA exemption", "loan prepayment"],
});

export default function FinanceHubPage() {
  return (
    <VerseHubPage
      title="MoneyVerse Financial Calculators"
      description="Salary, investment, loan, and Indian tax calculators with breakdowns, charts and CSV export. Rules are versioned by financial year."
      basePath={FINANCE_TOOLS_PATH}
      tools={financeTools}
      extraLinks={existingFinanceLinks}
    />
  );
}
