import Link from "next/link";
import { ArrowRight, BarChart3, Bell, Film, LayoutDashboard, Shield, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function AdminViewBanner({
  pendingCount,
  pendingReelCount = 0,
}: {
  pendingCount: number;
  pendingReelCount?: number;
}) {
  const totalPending = pendingCount + pendingReelCount;

  return (
    <div className="hidden border-b border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card lg:block dark:border-white/10 dark:via-card">
      <div className="container flex flex-wrap items-center justify-between gap-2.5 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
          <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-[#20212b] text-[#f4c98d] dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Shield className="h-3.5 w-3.5" />
          </span>
          <span className="font-semibold">Admin View</span>
          <span className="hidden text-muted-foreground xl:inline">
            — approve blogs &amp; reels, manage users
          </span>
          {pendingCount > 0 && (
            <Badge variant="orange" className="rounded-full">
              {pendingCount} blog{pendingCount === 1 ? "" : "s"}
            </Badge>
          )}
          {pendingReelCount > 0 && (
            <Badge variant="orange" className="rounded-full">
              {pendingReelCount} reel{pendingReelCount === 1 ? "" : "s"}
            </Badge>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 border-[#e5d9c7] bg-card/80 dark:border-white/10">
            <Link href="/admin/page-visits" prefetch={false}>
              <BarChart3 className="h-3.5 w-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              Page visits
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 border-[#e5d9c7] bg-card/80 dark:border-white/10">
            <Link href="/admin/notifications" prefetch={false}>
              <Bell className="h-3.5 w-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              Notifications
            </Link>
          </Button>
          {pendingCount > 0 && (
            <Link
              href="/admin/moderation"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#20212b] px-3 text-xs font-semibold text-[#f4c98d] shadow-sm transition-colors hover:bg-[#343542] dark:bg-[#f0c992] dark:text-[#20212b] dark:hover:bg-[#f7d9b1]"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Blog queue <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          )}
          {pendingReelCount > 0 && (
            <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 border-[#e5d9c7] bg-card/80 dark:border-white/10">
              <Link href="/admin/reels-moderation">
                <Film className="h-3.5 w-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
                Reel queue <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </Button>
          )}
          {totalPending === 0 && (
            <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 border-[#e5d9c7] bg-card/80 dark:border-white/10">
              <Link href="/admin/moderation">
                <ShieldCheck className="h-3.5 w-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
                Moderation <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </Button>
          )}
          <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 border-[#e5d9c7] bg-card/80 dark:border-white/10">
            <Link href="/dashboard">
              <LayoutDashboard className="h-3.5 w-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              Creator dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
