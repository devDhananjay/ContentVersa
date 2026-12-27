import type { LucideIcon } from "lucide-react";

interface SportsSectionHeaderProps {
  eyebrow?: string;
  title: string;
  highlight?: string;
  icon?: LucideIcon;
}

export function SportsSectionHeader({
  eyebrow,
  title,
  highlight,
  icon: Icon,
}: SportsSectionHeaderProps) {
  return (
    <div className="mb-4 flex items-center gap-3">
      {Icon && (
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
          <Icon className="size-5" />
        </span>
      )}
      <div className="min-w-0">
        {eyebrow && (
          <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
            {eyebrow}
          </span>
        )}
        <h2 className="mt-0.5 font-display text-xl font-extrabold tracking-tight sm:text-2xl">
          {title}{" "}
          {highlight && <span className="text-[#94601f] dark:text-[#f0c992]">{highlight}</span>}
        </h2>
      </div>
    </div>
  );
}
