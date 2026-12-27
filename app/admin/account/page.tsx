import Link from "next/link";
import { redirect } from "next/navigation";
import { BadgeCheck, Inbox, LayoutDashboard, Mail, Settings, Shield, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/roles";
import { getAdminPendingCount } from "@/lib/data/admin-data";

export default async function AdminAccountPage() {
  const session = await getCurrentUser();
  if (!session) redirect("/auth/sign-in?next=/admin/account");
  if (!isAdminRole(session.role)) redirect("/dashboard");

  const pendingCount = await getAdminPendingCount();

  return (
    <div className="container py-8 max-w-2xl">
      <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
          <Shield className="size-5" />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
            Administrator profile
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
            Admin account
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your platform administrator profile and shortcuts.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-[#e5d9c7] bg-card p-6 space-y-4 shadow-sm dark:border-white/10">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">
            <User className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Name
          </p>
          <p className="mt-1 font-semibold text-lg">{session.name || session.username}</p>
        </div>
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">
            <Mail className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Email
          </p>
          <p className="mt-1 font-medium">{session.email}</p>
        </div>
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">
            <BadgeCheck className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Role
          </p>
          <Badge variant="orange" className="mt-1 capitalize">
            {session.role?.toLowerCase().replace(/_/g, " ")}
          </Badge>
        </div>
        {pendingCount > 0 && (
          <div className="pt-2">
            <p className="text-sm text-muted-foreground mb-2">
              {pendingCount} blog{pendingCount === 1 ? "" : "s"} waiting for your review.
            </p>
            <Link href="/admin/moderation">
              <Button variant="gradient" className="gap-2">
                <Inbox className="h-4 w-4" />
                Open moderation queue
              </Button>
            </Link>
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href="/admin/settings">
          <Button variant="outline" className="w-full gap-2 justify-start">
            <Settings className="h-4 w-4" />
            Admin settings
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="outline" className="w-full gap-2 justify-start">
            <LayoutDashboard className="h-4 w-4" />
            Creator dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
