import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import Link from "next/link";
import { Gem } from "lucide-react";
import { PageBack } from "@/components/site/page-back";
import { GoldPriceHub } from "./gold-price-hub";
import { SilverRateTool } from "@/components/tools/silver-rate-tool";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getGoldPriceSnapshot } from "@/lib/goldverse/gold-price";
import { getSilverPriceSnapshot } from "@/lib/goldverse/silver-price";

export async function GoldVerseBrowseShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [gold, silver] = await Promise.all([
    getGoldPriceSnapshot(),
    getSilverPriceSnapshot(),
  ]);
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  return (
    <div className="container space-y-6 py-5 sm:space-y-8 sm:py-8">
      <PageBack href="/" label={t(dict, "common.home")} />
      <ToolWorkspaceHeader
        title={t(dict, "hubs.goldTitle")}
        description={t(dict, "hubs.goldSub")}
        category={t(dict, "hubs.goldBadge")}
        icon={<Gem />}
        path="/goldverse"
      />
      <GoldPriceHub initial={gold} />
      <div className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-xl font-bold tracking-tight">
            {t(dict, "hubs.goldSilverRate")}
          </h2>
          <Link
            href="/tools/silver-rate"
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            {t(dict, "hubs.goldFullTool")}
          </Link>
        </div>
        <SilverRateTool initial={silver} />
      </div>
      <div className="border-t border-amber-500/10 pt-2">{children}</div>
    </div>
  );
}
