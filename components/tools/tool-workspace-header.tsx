import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ToolWorkspaceActions } from "./tool-workspace-actions";

export function ToolWorkspaceHeader({
  title, description, path, category, icon, detail, titleId,
}: {
  title: string;
  titleId?: string;
  description: string;
  path?: string;
  category: string;
  icon: ReactNode;
  detail?: ReactNode;
}) {
  return (
    <header className="tool-workspace-hero relative isolate overflow-hidden rounded-3xl border border-border/80 bg-card px-4 py-4 sm:px-8 sm:py-8">
      <div className="tool-workspace-art pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[34%] items-center justify-center sm:flex" aria-hidden="true">
        <div className="grid size-28 rotate-[-10deg] place-items-center rounded-[2rem] border border-foreground/10 bg-card/60 text-foreground/30 shadow-sm [&>svg]:size-12">
          {icon}
        </div>
      </div>
      <div className="relative max-w-2xl space-y-3 sm:max-w-[68%]">
        <div className={cn("flex min-h-11 items-center gap-2.5 text-sm font-semibold text-muted-foreground", path && "max-sm:pr-44")}>
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground [&>svg]:size-[18px]" aria-hidden="true">{icon}</span>
          {category}
        </div>
        <h1 id={titleId} className="text-pretty font-display text-[1.7rem] font-bold leading-[1.08] tracking-tight sm:text-[2.5rem] lg:text-[2.85rem]">{title}</h1>
        <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
        {detail ? <div className="text-xs leading-relaxed text-muted-foreground sm:text-sm">{detail}</div> : null}
      </div>
      {path && <ToolWorkspaceActions path={path} compact />}
    </header>
  );
}
