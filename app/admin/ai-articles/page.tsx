import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AiArticleGenerator } from "@/components/admin/ai-article-generator";
import { AiPublishingPipeline } from "@/components/admin/ai-publishing-pipeline";
import { AiAutoGenToggle } from "@/components/admin/ai-auto-gen-toggle";
import { AdsenseRecoveryPanel } from "@/components/admin/adsense-recovery-panel";
import { isGeminiBlogConfigured } from "@/lib/ai/gemini";

export default function AdminAiArticlesPage() {
  const geminiOk = isGeminiBlogConfigured();

  return (
    <div className="container py-8 max-w-4xl space-y-12">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="gap-1.5 mb-4 -ml-2">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Sparkles className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              AI &amp; Automation
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              AI articles
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Multi-agent publishing pipeline plus classic one-click topic drafts.
            </p>
          </div>
        </div>
      </div>

      {!geminiOk && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <strong>GEMINI_BLOG_API_KEY</strong> (or{" "}
          <strong>GEMINI_API_KEY</strong>) is not set on the server. Add it to{" "}
          <code className="text-xs">.env</code> and restart the app.
        </div>
      )}

      <AdsenseRecoveryPanel />

      <AiAutoGenToggle />

      <AiPublishingPipeline />

      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm">
        <p className="font-medium">P2 SEO pipeline</p>
        <p className="text-muted-foreground mt-1">
          Curated topics & refresh queue — pick GSC winners first, then draft here.
        </p>
        <Link href="/admin/seo" className="inline-block mt-2 text-primary hover:underline text-sm font-medium">
          Open SEO pipeline<InlineForwardArrow />
        </Link>
      </div>

      <div className="border-t pt-10">
        <h2 className="font-display text-2xl font-bold mb-2">Classic hot topics</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Quick generate from category topics (single-step, same as before).
        </p>
        <AiArticleGenerator />
      </div>
    </div>
  );
}
