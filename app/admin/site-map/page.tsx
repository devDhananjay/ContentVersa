import Link from "next/link";
import { ArrowLeft, FolderTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModuleCard } from "@/components/site/visual-sitemap";
import { SITE_MAP_ADMIN } from "@/lib/data/site-map-tree";

export default function AdminSiteMapPage() {
  return (
    <div className="container py-8 max-w-6xl">
      <div className="mb-8">
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="gap-1.5 mb-4 -ml-2">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <FolderTree className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Staff architecture
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              Internal Admin &amp; Cron Map
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Staff-only architecture map of admin routes, cron endpoints, and configuration keys (hidden from public /site-map).
            </p>
          </div>
        </div>
      </div>

      <ModuleCard module={SITE_MAP_ADMIN} showConnector={false} />
    </div>
  );
}
