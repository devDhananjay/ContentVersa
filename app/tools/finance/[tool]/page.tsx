import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { getActiveFinanceRules } from "@/lib/tools/finance-rules-store";
import { FINANCE_TOOLS_PATH, allFinanceToolsMeta, financeTools, financeToolsMap } from "@/lib/tools/finance-tools";
import { global3000MetaMap } from "@/lib/tools/packs/global3000/manifest";
import { FinanceCalcClient } from "../finance-calc-client";

type Props = { params: Promise<{ tool: string }> };

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export function generateStaticParams() {
  return allFinanceToolsMeta.filter((t) => !global3000MetaMap.has(t.slug)).map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = financeToolsMap.get(slug) ?? allFinanceToolsMeta.find((t) => t.slug === slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${FINANCE_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function FinanceToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = financeToolsMap.get(slug) ?? allFinanceToolsMeta.find((t) => t.slug === slug);
  if (!tool) notFound();
  const rules = slug === "rent-vs-buy" ? undefined : await getActiveFinanceRules();
  const related = slug === "rent-vs-buy"
    ? financeTools.filter((t) => ["loan-amortization", "loan-prepayment", "stamp-duty"].includes(t.slug))
    : financeTools.filter((t) => t.slug !== slug).slice(0, 8);
  return (
    <VerseToolShell
      tool={tool}
      hubTitle="MoneyVerse Calculators"
      hubPath={FINANCE_TOOLS_PATH}
      related={related}
      moreRelated={allFinanceToolsMeta}
    >
      {rules && <p className="rounded-lg border bg-muted/30 px-3.5 py-2 text-xs text-muted-foreground">
        Active rule version: <strong className="text-foreground">{rules.label}</strong> (effective {rules.effectiveFrom}, verified{" "}
        <time dateTime={rules.verifiedOn}>{rules.verifiedOn}</time>{" · "}
        <a href={rules.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          {rules.sourceLabel}
        </a>
        )
      </p>}
      <FinanceCalcClient slug={slug} rules={rules} />
    </VerseToolShell>
  );
}
