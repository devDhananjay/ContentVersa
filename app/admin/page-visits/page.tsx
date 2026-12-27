import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, Globe, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/roles";
import { PublicTrafficReport } from "./public-traffic-report";
import { SignedInActivity } from "./signed-in-activity";

export default async function AdminPageVisits({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getCurrentUser();
  if (!session) redirect("/auth/sign-in?next=/admin/page-visits");
  if (!isAdminRole(session.role)) redirect("/dashboard?error=admin_required");

  const params = await searchParams;
  const activity = params.view === "activity";

  return (
    <div className="container max-w-6xl space-y-6 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <BarChart3 className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Analytics &amp; traffic
            </p>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Page visits</h1>
          </div>
        </div>
        <nav aria-label="Page visit reports" className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant={activity ? "outline" : "default"} className="gap-1.5">
            <Link href="/admin/page-visits" aria-current={activity ? undefined : "page"}>
              <Globe className="size-4" aria-hidden="true" />
              Public traffic
            </Link>
          </Button>
          <Button asChild size="sm" variant={activity ? "default" : "outline"} className="gap-1.5">
            <Link href="/admin/page-visits?view=activity" aria-current={activity ? "page" : undefined}>
              <UserCheck className="size-4" aria-hidden="true" />
              Signed-in activity
            </Link>
          </Button>
        </nav>
      </header>

      {activity ? <SignedInActivity params={params} /> : <PublicTrafficReport params={params} />}
    </div>
  );
}
