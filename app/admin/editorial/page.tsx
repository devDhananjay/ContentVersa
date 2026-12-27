import { AdminPageGuide } from "@/components/admin/page-guide";
import Link from "next/link";
import { ArrowLeft, FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listPrefixSettings, type EditorialItem, type RedirectRule } from "@/lib/admin/expansion-store";
import { CONTENT_REDIRECTS } from "@/lib/seo/content-redirects";
import { EditorialClient } from "./editorial-client";

export const dynamic = "force-dynamic";

export default async function AdminEditorialPage() {
  const [rawItems, rawRedirects] = await Promise.all([
    listPrefixSettings<Omit<EditorialItem, "id" | "updatedAt">>("editorial.item."),
    listPrefixSettings<Omit<RedirectRule, "id">>("seo.redirect."),
  ]);

  const items: EditorialItem[] = rawItems.map((r) => ({ ...r.data, id: r.id, updatedAt: r.updatedAt }));
  const redirects: RedirectRule[] = rawRedirects.map((r) => ({ ...r.data, id: r.id }));

  return (
    <div className="container max-w-5xl space-y-8 py-8">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="-ml-2 mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <FileCheck2 className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Editorial &amp; SEO
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              Content planning &amp; URL redirects
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Manage content briefs, keyword intent, human/fact-check approval stages, and SEO redirects.
            </p>
          </div>
        </div>
      </div>

      <AdminPageGuide summary="Editorial records are planning notes. Saving one does not publish an article or schedule a social post." steps={[{"title": "Plan content", "description": "Record a topic, target search phrase, author and due date."}, {"title": "Review progress", "description": "Track draft, review and approval stages in the content calendar."}, {"title": "Redirect URLs", "description": "301 is a permanent move; 302 is temporary. Enter site paths beginning with /."}]} links={[{"href": "/admin/blogs", "label": "Manage articles"}, {"href": "/admin/meta-publishing", "label": "Social publishing"}, {"href": "/admin/translations", "label": "Hindi review"}]} />
      <EditorialClient
        items={items}
        redirects={redirects}
        staticRedirectCount={CONTENT_REDIRECTS.length}
      />
    </div>
  );
}
