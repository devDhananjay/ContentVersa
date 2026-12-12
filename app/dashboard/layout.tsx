import { redirect } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/roles";
import { getDashboardNavBadgesCached } from "@/lib/data/dashboard-data";
import { getAdminPendingCount } from "@/lib/data/admin-data";
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentUser();
  if (!session) {
    redirect("/auth/sign-in?next=/dashboard/settings");
  }

  // Keep layout cheap: full dashboard stats load only on pages that need them.
  const [badges, adminPendingCount] = await Promise.all([
    getDashboardNavBadgesCached(session),
    isAdminRole(session.role) ? getAdminPendingCount() : Promise.resolve(0),
  ]);

  return (
    <div className="flex min-w-0 flex-col lg:flex-row">
      <DashboardSidebar
        unreadNotifications={badges.unreadNotifications}
        adminPendingCount={adminPendingCount}
      />
      <div className="min-w-0 flex-1 pb-20 lg:pb-0">{children}</div>
    </div>
  );
}
