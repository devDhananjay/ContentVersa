import Link from "next/link";
import { AdminPageGuide } from "@/components/admin/page-guide";
import { ArrowLeft, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TranslationsQueue } from "@/components/admin/translations-queue";

export const dynamic = "force-dynamic";

export default function AdminTranslationsPage() {
  return (
    <div className="container max-w-5xl py-8 space-y-6">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="-ml-2 mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Languages className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Editorial &amp; Localization
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              Hindi translation review
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground max-w-2xl">
              Review AI Hindi drafts. Approve to publish under{" "}
              <code className="text-xs">/hi/blog/…</code>. Money/jobs niches stay draft
              until you approve.
            </p>
          </div>
        </div>
      </div>

      <AdminPageGuide summary="This queue contains Hindi article translations, not translations of every tool or page." steps={[{"title": "Draft", "description": "The Hindi copy is saved but not approved for public reading."}, {"title": "Review", "description": "Check meaning, names, numbers and source facts against the English article."}, {"title": "Publish", "description": "Approve Hindi makes the translation public when the original article is published."}]} links={[{"href": "/admin/blogs", "label": "Article editor"}, {"href": "/admin/editorial", "label": "Content planning"}]} />
      <TranslationsQueue />
    </div>
  );
}
