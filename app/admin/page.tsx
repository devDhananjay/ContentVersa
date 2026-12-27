import Link from "next/link";
import Image from "next/image";
import { Users2, FileText, AlertOctagon, ArrowRight, CheckCircle2, Clock, Compass, LayoutDashboard } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAdminOverview } from "@/lib/data/admin-data";
import { adminNavItems } from "@/lib/admin/nav";
import { formatNumber } from "@/lib/utils";

export default async function AdminOverview() {
  const data = await getAdminOverview();

  const pendingCount = data?.pendingCount ?? 0;
  const publishedCount = data?.publishedCount ?? 0;
  const userCount = data?.userCount ?? 0;
  const pendingBlogs = data?.pendingBlogs ?? [];

  return (
    <div className="container py-8 max-w-6xl">
      <div className="mb-8 flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
          <LayoutDashboard className="size-5" />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">Platform overview</p>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight mt-0.5">
            ContentVerse India <span className="text-gradient">Admin</span>
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm">
            Use the admin tabs, or open <strong>Admin View</strong> anytime from the navbar or your profile menu.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link href="/admin/users" className="block">
          <StatCard
            label="Users"
            value={formatNumber(userCount)}
            delta={0}
            icon={<Users2 className="h-5 w-5" />}
            color="from-neon-blue to-neon-cyan"
            index={0}
          />
        </Link>
        <Link href="/admin/blogs?status=published" className="block">
          <StatCard
            label="Published"
            value={formatNumber(publishedCount)}
            delta={0}
            icon={<FileText className="h-5 w-5" />}
            color="from-neon-purple to-neon-pink"
            index={1}
          />
        </Link>
        <StatCard
          label="Pending review"
          value={String(pendingCount)}
          delta={pendingCount > 0 ? pendingCount : 0}
          icon={<AlertOctagon className="h-5 w-5" />}
          color="from-red-500 to-orange-500"
          index={2}
        />
        <StatCard
          label="Drafts"
          value={String(data?.draftCount ?? 0)}
          delta={0}
          icon={<CheckCircle2 className="h-5 w-5" />}
          color="from-neon-orange to-neon-pink"
          index={3}
        />
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-[#e5d9c7] bg-card p-6 shadow-sm dark:border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <Clock className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              <span>Pending moderation</span>
            </h2>
            <Link href="/admin/moderation">
              <Button variant="gradient" size="sm" className="gap-1.5">
                Open queue <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {pendingBlogs.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No blogs waiting for approval.
              </p>
            ) : (
              pendingBlogs.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center gap-3 p-3 rounded-xl border bg-background/60"
                >
                  <div className="relative h-10 w-14 rounded-md bg-muted shrink-0 overflow-hidden">
                    {b.coverImage ? (
                      <Image src={b.coverImage} alt="" fill sizes="56px" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{b.title}</p>
                    <p className="text-xs text-muted-foreground">
                      By {b.author.name} · {b.category}
                    </p>
                  </div>
                  <Badge variant="warning">PENDING</Badge>
                  <Link href={`/admin/blogs/${b.id}`}>
                    <Button size="sm" variant="outline">
                      View details
                    </Button>
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#e5d9c7] bg-card p-6 space-y-4 shadow-sm dark:border-white/10">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Compass className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>Quick links</span>
          </h2>
          {[
            ...adminNavItems({ pendingCount }).filter((item) => item.href !== "/admin"),
            { href: "/dashboard", label: "Creator dashboard", desc: "Back to your studio" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-[#ece4d8] hover:border-[#d8b98e] transition-colors dark:border-white/10"
            >
              <div className="min-w-0">
                <p className="font-semibold text-sm">{link.label}</p>
                <p className="text-xs text-muted-foreground">{link.desc}</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
