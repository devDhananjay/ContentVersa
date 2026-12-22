import Link from "next/link";
import { redirect } from "next/navigation";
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
      <header className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Page visits</h1>
        <nav aria-label="Page visit reports" className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant={activity ? "outline" : "default"}>
            <Link href="/admin/page-visits" aria-current={activity ? undefined : "page"}>Public traffic</Link>
          </Button>
          <Button asChild size="sm" variant={activity ? "default" : "outline"}>
            <Link href="/admin/page-visits?view=activity" aria-current={activity ? "page" : undefined}>Signed-in activity</Link>
          </Button>
        </nav>
      </header>

      {activity ? <SignedInActivity params={params} /> : <PublicTrafficReport params={params} />}
    </div>
  );
}
