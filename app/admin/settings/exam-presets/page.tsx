import { redirect } from "next/navigation";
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
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold">Exam document presets</h1>
        <p className="text-sm text-muted-foreground">
          Enter the requirements from the notice for the named exam cycle. Use the last applicable date in India. Published presets expire automatically after that date.
        </p>
      </header>
      {!presets ? (
        <p role="status">Connect the database to manage presets.</p>
      ) : (
        <>
          <section className="space-y-4 rounded-xl border bg-card p-5">
            <h2 className="text-lg font-semibold">New preset</h2>
            <PresetForm today={today} />
          </section>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Saved presets</h2>
            {presets.length === 0 && <p className="text-sm text-muted-foreground">No presets yet.</p>}
            {presets.map((preset) => (
              <details key={preset.id} className="space-y-4 rounded-xl border bg-card p-5">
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
