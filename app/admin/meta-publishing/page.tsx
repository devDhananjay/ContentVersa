import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MetaPublishingPanel } from "@/components/admin/meta-publishing-panel";
import { isMetaAppConfigured } from "@/lib/meta/config";

export default function AdminMetaPublishingPage() {
  const appConfigured = isMetaAppConfigured();

  return (
    <div className="container py-8 max-w-5xl">
      <div className="mb-8">
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="gap-1.5 mb-4 -ml-2">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Share2 className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Social Distribution
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              Meta Publishing
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Review today&apos;s scheduled Facebook and Instagram posts, retry anything that
              failed, and publish blogs or reels with the Meta Graph API.
            </p>
          </div>
        </div>
      </div>

      {!appConfigured && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
          <strong>Optional:</strong> Set <code className="text-xs">META_APP_ID</code> and{" "}
          <code className="text-xs">META_APP_SECRET</code> for OAuth connect. You can also
          paste a Page access token in manual setup below.
        </div>
      )}

      <Suspense
        fallback={
          <div className="flex justify-center py-16 text-muted-foreground">Loading…</div>
        }
      >
        <MetaPublishingPanel />
      </Suspense>
    </div>
  );
}
