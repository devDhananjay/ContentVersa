import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReelModerationQueue } from "@/components/admin/reel-moderation-queue";
import { getCurrentUser } from "@/lib/auth";
import { getAdminReelModerationQueue } from "@/lib/data/admin-data";

const ADMIN_ROLES = ["MODERATOR", "ADMIN", "SUPER_ADMIN"] as const;

export default async function ReelModerationPage() {
  const session = await getCurrentUser();
  if (!session) redirect("/auth/sign-in?next=/admin/reels-moderation");

  if (!ADMIN_ROLES.includes(session.role as (typeof ADMIN_ROLES)[number])) {
    redirect("/dashboard?error=admin_required");
  }

  const { pending, rejected } = await getAdminReelModerationQueue();

  return (
    <div className="container py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8 gap-4 flex-wrap rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Film className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Short video review
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              Reel moderation
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Approve or reject flagged reels before they go public.
            </p>
          </div>
        </div>
        <Link href="/admin/moderation">
          <Button variant="outline" className="gap-1.5">
            <FileText className="h-4 w-4" /> Blog queue
          </Button>
        </Link>
      </div>

      <ReelModerationQueue pending={pending} rejected={rejected} />
    </div>
  );
}
