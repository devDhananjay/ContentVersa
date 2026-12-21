"use client";

import { useId, type ReactNode } from "react";
import { Check, FileText, LayoutTemplate, PencilLine, ShieldCheck } from "lucide-react";
import "./paper.css";

export const fieldClass = "w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2.5 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm";
export const panelClass = "min-w-0 space-y-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5";
export const builderColumns = "grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]";

export function BuilderField({ label, value, onChange, placeholder, type, multiline, maxLength = 160 }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string;
  type?: string; multiline?: boolean; maxLength?: number;
}) {
  const id = useId();
  return (
    <div className={`grid min-w-0 gap-1.5 text-sm font-medium ${multiline ? "sm:col-span-2" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {multiline
        ? <textarea id={id} className={fieldClass} rows={3} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} />
        : <input id={id} className={fieldClass} type={type ?? "text"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} />}
    </div>
  );
}

export function TemplatePicker<T extends string>({ options, selected, select, gallery }: {
  options: readonly { id: T; name: string; description: string; accent: string; image?: string }[];
  selected: T; select: (id: T) => void; gallery: "biodata" | "resume";
}) {
  return (
    <section className={panelClass} aria-labelledby="document-templates">
      <h2 id="document-templates" className="flex items-center gap-2 text-base font-semibold"><LayoutTemplate className="size-4" aria-hidden="true" /> Choose a template</h2>
      <div className={`grid gap-2 sm:gap-3 ${gallery === "biodata" ? "grid-cols-3 md:grid-cols-5" : "grid-cols-2 sm:grid-cols-4"}`}>
        {options.map((option) => (
          <button type="button" key={option.id} aria-pressed={selected === option.id} onClick={() => select(option.id)}
            className="relative flex min-w-0 flex-col items-center gap-2 rounded-xl border p-2 text-center hover:bg-muted/60 aria-pressed:border-primary aria-pressed:bg-primary/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-3 sm:p-3">
            <span className={`template-thumbnail ${gallery === "biodata" ? "wedding-thumbnail" : "resume-thumbnail"}`} data-template={option.id}
              style={{ "--ink": option.accent, "--emblem": option.image ? `url(${option.image})` : undefined } as React.CSSProperties} aria-hidden="true">
              <span /><span /><span /><span />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block break-words text-xs font-semibold sm:text-sm">{option.name}</span>
              <span className="block text-[11px] leading-snug text-muted-foreground sm:text-xs">{option.description}</span>
            </span>
            {selected === option.id && <Check className="absolute right-1.5 top-1.5 size-3.5 rounded-full bg-background text-primary sm:size-4" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </section>
  );
}

export type BuilderView = "form" | "preview" | "review";
const views = [
  { id: "form", label: "Edit details", icon: PencilLine },
  { id: "preview", label: "Preview", icon: FileText },
  { id: "review", label: "ATS check", icon: ShieldCheck },
] as const;

export function BuilderNavigation({ view, onChange, review = false }: {
  view: BuilderView; onChange: (view: BuilderView) => void; review?: boolean;
}) {
  return (
    <nav aria-label="Document workspace" className="sticky top-[var(--site-header-offset,72px)] z-20 scroll-mt-[var(--site-header-offset,72px)] rounded-xl border bg-background p-1 shadow-sm lg:hidden">
      <div className="flex gap-1">
        {views.slice(0, review ? 3 : 2).map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={view === id}
            onClick={(event) => {
              if (view === id) return;
              const navigation = event.currentTarget.closest("nav");
              onChange(id);
              window.requestAnimationFrame(() => navigation?.scrollIntoView({ block: "start" }));
            }}
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-1 text-xs font-medium text-muted-foreground hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
            <Icon className="size-4 shrink-0" aria-hidden="true" /> {label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export function DocumentPreview({ children, actions, className = "" }: {
  children: ReactNode; actions: ReactNode; className?: string;
}) {
  return (
    <section id="document-preview" aria-labelledby="document-preview-title" className={`min-w-0 scroll-mt-[calc(var(--site-header-offset,72px)+60px)] space-y-4 rounded-2xl border border-border/80 bg-muted/40 p-3 sm:p-5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="document-preview-title" className="flex items-center gap-2 font-semibold"><FileText className="size-4" aria-hidden="true" /> Document preview</h2>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto [&>button]:min-h-10">{actions}</div>
      </div>
      {children}
    </section>
  );
}
