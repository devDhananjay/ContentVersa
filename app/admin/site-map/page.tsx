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
        <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight flex items-center gap-3">
          <FolderTree className="h-8 w-8 text-neon-purple" />
          Internal Admin &amp; Cron Map
        </h1>
        <p className="text-muted-foreground mt-1">
          Staff-only architecture map of admin routes, cron endpoints, and configuration keys (hidden from public /site-map).
        </p>
      </div>

      <ModuleCard module={SITE_MAP_ADMIN} showConnector={false} />
    </div>
  );
}
