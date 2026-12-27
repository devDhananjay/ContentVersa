import type { LucideIcon } from "lucide-react";

export const premiumPanel =
  "min-w-0 overflow-hidden rounded-[1.75rem] border border-[#e5d9c7] bg-card shadow-[0_18px_50px_-28px_rgba(73,52,28,0.35)] dark:border-white/10 dark:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.8)]";

export const premiumCard =
  "group flex h-full min-w-0 flex-nowrap items-center gap-3 rounded-2xl border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] p-3.5 text-sm font-semibold leading-snug text-foreground shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d8b98e] hover:shadow-[0_10px_24px_-14px_rgba(112,76,32,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transform-none motion-reduce:transition-none dark:border-white/10 dark:from-white/[0.05] dark:to-white/[0.02] dark:hover:border-[#d8b98e]/50";

export const premiumIcon =
  "grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] transition-colors group-hover:bg-[#20212b] group-hover:text-[#f4c98d] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995] dark:group-hover:bg-[#f0c992] dark:group-hover:text-[#20212b]";

export const premiumArrow =
  "size-4 shrink-0 text-muted-foreground/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transform-none";

export function PremiumSuggestionHeader({
  title,
  description,
  icon: Icon,
  hi = false,
  eyebrow,
}: {
  title: string;
  description?: string;
  icon: LucideIcon;
  hi?: boolean;
  eyebrow?: string;
}) {
  return (
    <div className="flex items-center gap-3.5 border-b border-[#eadfce] bg-gradient-to-r from-[hsl(var(--saffron)/0.16)] via-[#faf7f1] to-card px-5 py-5 sm:gap-4 sm:px-7 sm:py-6 dark:border-white/10 dark:via-card">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md ring-1 ring-black/5 sm:size-12 dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
          {eyebrow ?? (hi ? "आगे खोजें" : "Continue exploring")}
        </p>
        <h2 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
    </div>
  );
}
