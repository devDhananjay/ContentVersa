import { redirect } from "next/navigation";
import { FileCheck2, FolderKanban, PlusCircle } from "lucide-react";
import { PageBack } from "@/components/site/page-back";
import { getCurrentUser } from "@/lib/auth";
import { resolveSessionRole } from "@/lib/auth/resolve-session-role";
import { isDatabaseConfigured, safeDbQuery } from "@/lib/prisma";
import { indiaDate, isActiveExamPreset } from "@/lib/tools/exam-preset";
import { readExamPresets } from "@/lib/tools/exam-preset-store";
import { PresetForm } from "./preset-form";

export const dynamic = "force-dynamic";

export default async function ExamPresetAdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in?next=/admin/settings/exam-presets");
  const role = await resolveSessionRole(user);
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") redirect("/admin/settings");
  const today = indiaDate();
  const presets = isDatabaseConfigured()
    ? await safeDbQuery(null, readExamPresets, "DocVerse preset admin")
    : null;

  return (
    <div className="container max-w-5xl space-y-6 py-8">
      <PageBack href="/admin/settings" label="CMS settings" />
      <header className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
          <FileCheck2 className="size-5" />
        </span>
        <div className="space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
            DocVerse presets
          </p>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Exam document presets</h1>
          <p className="text-sm text-muted-foreground">
            Enter the requirements from the notice for the named exam cycle. Use the last applicable date in India. Published presets expire automatically after that date.
          </p>
        </div>
      </header>
      {!presets ? (
        <p role="status">Connect the database to manage presets.</p>
      ) : (
        <>
          <section className="space-y-4 rounded-2xl border border-[#e5d9c7] bg-card p-5 shadow-sm dark:border-white/10">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <PlusCircle className="size-4 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              New preset
            </h2>
            <PresetForm today={today} />
          </section>
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <FolderKanban className="size-4 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              Saved presets
            </h2>
            {presets.length === 0 && <p className="text-sm text-muted-foreground">No presets yet.</p>}
            {presets.map((preset) => (
              <details key={preset.id} className="space-y-4 rounded-2xl border border-[#e5d9c7] bg-card p-5 shadow-sm dark:border-white/10">
                <summary className="cursor-pointer font-medium">
                  {preset.exam} · {preset.cycle} · {isActiveExamPreset(preset, today) ? "Published" : preset.published ? "Expired" : "Unpublished"}
                </summary>
                <PresetForm today={today} preset={preset} />
              </details>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
