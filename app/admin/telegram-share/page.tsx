import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  TelegramSharePanel,
  type TrendingNewsItem,
} from "@/components/admin/telegram-share-panel";
import { TelegramSetupWizard } from "@/components/admin/telegram-setup-wizard";
import { getTrendingHybrid } from "@/lib/data/blog-db";

export const dynamic = "force-dynamic";

export default async function AdminTelegramSharePage() {
  let news: TrendingNewsItem[] = [];
  try {
    const blogs = await getTrendingHybrid(12);
    news = blogs.map((b) => ({
      id: b.id,
      title: b.title,
      slug: b.slug,
      path: `/blog/${b.slug}`,
      views: typeof b.views === "number" ? b.views : undefined,
    }));
  } catch {
    news = [];
  }

  return (
    <div className="container py-8 max-w-5xl space-y-8">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="gap-1.5 mb-4 -ml-2">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Send className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Social Distribution
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              Telegram share desk
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Top money / jobs / trending news — copy tip + interlinks, Telegram pe paste.
            </p>
          </div>
        </div>
      </div>

      <TelegramSetupWizard />
      <TelegramSharePanel news={news} />
    </div>
  );
}
