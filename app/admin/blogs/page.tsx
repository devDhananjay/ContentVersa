import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminBlogsTable } from "@/components/admin/admin-blogs-table";
import { getAdminBlogs, getAdminBlogsByStatus } from "@/lib/data/admin-data";

export default async function AdminBlogsPage() {
  const byStatus = await getAdminBlogsByStatus();
  const all = [
    ...byStatus.pending,
    ...byStatus.published,
    ...byStatus.rejected,
    ...byStatus.draft,
    ...byStatus.archived,
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="container py-8 max-w-6xl">
      <div className="mb-8">
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="gap-1.5 mb-4 -ml-2">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <FileText className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Content library
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              All blogs ({all.length})
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Click any post to read full content, author info, and approval history.
            </p>
          </div>
        </div>
      </div>

      <AdminBlogsTable
        all={all}
        pending={byStatus.pending}
        published={byStatus.published}
        rejected={byStatus.rejected}
        draft={byStatus.draft}
        archived={byStatus.archived}
      />
    </div>
  );
}
