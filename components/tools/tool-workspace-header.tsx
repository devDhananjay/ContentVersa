import type { ReactNode } from "react";
import { ToolVisitorCount } from "./tool-visitor-count";
import { ToolWorkspaceActions } from "./tool-workspace-actions";

export function ToolWorkspaceHeader({
  title, description, path, category, icon, detail, titleId, visitorPath,
}: {
  title: string;
  titleId?: string;
  description: string;
  path?: string;
  category: string;
  icon: ReactNode;
  detail?: ReactNode;
  visitorPath?: string;
}) {
  return (
    <header className="tool-workspace-hero relative isolate overflow-hidden rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
      <div className="tool-workspace-art pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[30%] items-center justify-center sm:flex" aria-hidden="true">
        <div className="grid tool-workspace-emblem size-24 place-items-center rounded-[1.75rem] border border-[#e5d9c7]/80 bg-card/60 text-[#94601f]/35 shadow-sm dark:border-white/10 dark:text-[#f4c98d]/25 [&>svg]:size-10">
          {icon}
        </div>
      </div>
      <div className="relative flex items-start gap-3.5 sm:max-w-[74%]">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b] [&>svg]:size-5" aria-hidden="true">
          {icon}
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
            {category}
          </p>
          <h1 id={titleId} className="text-pretty font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{title}</h1>
          <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>
          {visitorPath && <div className="pt-1"><ToolVisitorCount name={title} path={visitorPath} /></div>}
          {detail ? <div className="pt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">{detail}</div> : null}
        </div>
      </div>
      {path && <ToolWorkspaceActions path={path} />}
    </header>
  );
}
