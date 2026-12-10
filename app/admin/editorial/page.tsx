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
        <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight">
          <FileCheck2 className="h-8 w-8 text-primary" />
          Editorial workflow &amp; redirects
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage content briefs, keyword intent, human/fact-check approval stages, and SEO redirects.
        </p>
      </div>
      <EditorialClient
        items={items}
        redirects={redirects}
        staticRedirectCount={CONTENT_REDIRECTS.length}
      />
    </div>
  );
}
