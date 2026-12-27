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
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <LineChart className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Search &amp; Growth
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              SEO pipeline (P2)
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Curated topics and refresh queue — review before deploy, no mass auto-publish.
            </p>
          </div>
        </div>
      </div>

      <SearchReport params={await searchParams} />
      <P2SeoPanel />
    </div>
  );
}
