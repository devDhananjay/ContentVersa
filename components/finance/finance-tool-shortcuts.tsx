import { ArrowRight, Calculator, ChartNoAxesCombined, FileSpreadsheet, Landmark, Wallet } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";

const tools = [
  { href: "/moneyverse", icon: Wallet, title: "Expense & budget tracker", hiTitle: "खर्च और बजट ट्रैकर", text: "Track UPI spends, bills and monthly budgets.", hiText: "UPI खर्च, बिल और महीने का बजट देखें।" },
  { href: "/moneyverse/bank-statement-analyzer", icon: FileSpreadsheet, title: "Bank statement analyzer", hiTitle: "बैंक स्टेटमेंट एनालाइज़र", text: "Find spending patterns and review transactions.", hiText: "लेन-देन और खर्च के पैटर्न देखें।" },
  { href: "/tools/emi-calculator", icon: Landmark, title: "EMI calculator", hiTitle: "EMI कैलकुलेटर", text: "Estimate monthly payments and total interest.", hiText: "मासिक किस्त और कुल ब्याज का अनुमान लगाएँ।" },
  { href: "/tools/sip-calculator", icon: ChartNoAxesCombined, title: "SIP calculator", hiTitle: "SIP कैलकुलेटर", text: "Compare monthly savings scenarios.", hiText: "मासिक बचत के अलग-अलग विकल्प देखें।" },
  { href: "/tools/salary-tax-calculator", icon: Calculator, title: "Salary tax calculator", hiTitle: "सैलरी टैक्स कैलकुलेटर", text: "Compare estimated tax under both regimes.", hiText: "दोनों टैक्स व्यवस्था में अनुमानित कर की तुलना करें।" },
];

export function FinanceToolShortcuts({ hindi }: { hindi: boolean }) {
  return (
    <section id="finance-tools" aria-labelledby="finance-tools-heading" className="scroll-mt-[var(--site-header-offset)] rounded-2xl border border-border/70 bg-card p-3 shadow-sm sm:p-4">
      <h2 id="finance-tools-heading" className="mb-3 font-display text-lg font-bold">{hindi ? "रोज़मर्रा के फ़ाइनेंस टूल" : "Everyday finance tools"}</h2>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {tools.map(({ href, icon: Icon, title, hiTitle, text, hiText }) => (
          <LocaleLink key={href} href={href} className="group grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl border border-[#dce3ee] bg-[#f2f5fb] p-2.5 transition-colors hover:border-blue-400/60 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-blue-400/15 dark:bg-[#182336] dark:hover:bg-blue-400/10">
            <span className="grid size-8 place-items-center rounded-lg bg-[#293b62] text-[#f4d8a9]"><Icon aria-hidden="true" className="size-4" /></span>
            <span>
              <span className="block text-xs font-bold leading-tight">{hindi ? hiTitle : title}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">{hindi ? hiText : text}</span>
            </span>
            <ArrowRight className="size-3.5 text-[#315487] motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1 dark:text-blue-200" aria-hidden="true" />
          </LocaleLink>
        ))}
      </div>
    </section>
  );
}
