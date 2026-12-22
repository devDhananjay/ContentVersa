import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { P2SeoPanel } from "@/components/admin/p2-seo-panel";
import { getCurrentUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/auth/roles";
import { SearchReport } from "./search-report";

export default async function AdminSeoPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getCurrentUser();
  if (!session) redirect("/auth/sign-in?next=/admin/seo");
  if (!isAdminUser(session)) redirect("/dashboard?error=admin_required");

  return (
    <div className="container py-8 max-w-5xl space-y-8">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="gap-1.5 mb-4 -ml-2">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight flex items-center gap-3">
          <LineChart className="h-8 w-8 text-emerald-500" />
          SEO pipeline (P2)
        </h1>
        <p className="text-muted-foreground mt-1">
          Curated topics and refresh queue — review before deploy, no mass auto-publish.
        </p>
      </div>

      <SearchReport params={await searchParams} />
      <P2SeoPanel />
    </div>
  );
}
