"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode, type Ref } from "react";
import { Check, FileText, LayoutTemplate, Maximize2, PencilLine, ShieldCheck, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { GlassSuggestions } from "@/components/ui/glass-suggestions";
import { cn } from "@/lib/utils";
import "./paper.css";

export const fieldClass = "builder-input w-full min-w-0 rounded-xl border border-input bg-background px-3.5 py-3 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-background sm:text-sm";
export const panelClass = "builder-panel min-w-0 space-y-4 rounded-2xl border border-border/80 bg-card p-4 sm:p-5";
export const builderColumns = "grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.17fr)]";

export function BuilderField({ label, value, onChange, placeholder, type, multiline, maxLength = 160,
  name, icon: Icon, suggestions, error, onBlur, required, max, autoComplete }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string;
  type?: string; multiline?: boolean; maxLength?: number;
  name?: string; icon?: LucideIcon; suggestions?: readonly string[]; error?: string;
  onBlur?: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  required?: boolean; max?: string; autoComplete?: string;
}) {
  const id = useId();
  const description = error ? `${id}-error` : undefined;
  const inputClass = cn(fieldClass, Icon && "pl-9", error && "border-destructive");
  const props = { id, name, value, onBlur, placeholder, maxLength, required, "aria-invalid": !!error || undefined, "aria-describedby": description };
  return (
    <div data-builder-field={name} className={`grid min-w-0 gap-1.5 text-sm font-medium ${multiline ? "sm:col-span-2" : ""}`}>
      <label htmlFor={id}>{label}{required && <span aria-hidden="true" className="ml-1 text-destructive">*</span>}</label>
      {suggestions && Icon ? (
        <GlassSuggestions {...props} label={label} onChange={onChange} suggestions={suggestions}
          icon={Icon} autoComplete={autoComplete} inputStyle={inputClass} invalid={!!error} showTrigger />
      ) : (
        <div className={Icon ? "relative" : undefined}>
          {Icon && <Icon className={cn("builder-icon pointer-events-none absolute left-3 size-4", multiline ? "top-3.5" : "top-1/2 -translate-y-1/2")} aria-hidden="true" />}
          {multiline
            ? <textarea {...props} className={inputClass} rows={3} onChange={(e) => onChange(e.target.value)} />
            : <input {...props} className={inputClass} type={type ?? "text"} max={max} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />}
        </div>
      )}
      {error && <p id={description} className="text-xs font-medium text-destructive" aria-live="polite">{error}</p>}
    </div>
  );
}

const paperWidth = 688;
const paperAspect = 297 / 210;

function PaperViewport({ children, fitPage = false, thumbnail = false, expanded = false }: {
  children: ReactNode; fitPage?: boolean; thumbnail?: boolean; expanded?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 0, height: 0 });

  useEffect(() => {
    const frame = host.current;
    if (!frame) return;
    const paper = sheet.current?.firstElementChild;
    const measure = () => {
      const availableWidth = frame.clientWidth;
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      const height = Math.min(viewportHeight * (expanded ? 0.71 : 0.67), 860);
      const paperHeight = Math.max(paperWidth * paperAspect, paper instanceof HTMLElement ? paper.offsetHeight : 0);
      const scale = Math.min(1, availableWidth / paperWidth, fitPage ? height / paperHeight : 1);
      const scaledHeight = Math.ceil(paperHeight * scale);
      setSize((current) => current.scale === scale && current.height === scaledHeight ? current : { scale, height: scaledHeight });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    if (paper) observer.observe(paper);
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, [expanded, fitPage]);

  return (
    <div
      className={thumbnail ? "document-thumbnail-frame" : `document-preview-mat focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring ${expanded ? "is-expanded" : ""}`}
      tabIndex={thumbnail ? undefined : 0}
      role={thumbnail ? undefined : "region"}
      aria-label={thumbnail ? undefined : "Scrollable document"}
    >
      <div ref={host} className="document-preview-host" style={{ height: size.height }}>
        <div ref={sheet} className="document-preview-sheet" style={{ width: paperWidth, transform: `translateX(-50%) scale(${size.scale})`, visibility: size.scale ? "visible" : "hidden" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function TemplatePicker<T extends string>({ options, selected, select, renderSample }: {
  options: readonly { id: T; name: string; description: string; accent?: string }[];
  selected: T; select: (id: T) => void; renderSample: (id: T) => ReactNode;
}) {
  const galleryId = useId();
  return (
    <section className={panelClass} aria-labelledby="document-templates">
      <h2 id="document-templates" className="flex items-center gap-2 text-base font-semibold"><LayoutTemplate className="size-4" aria-hidden="true" /> Choose a template</h2>
      <div className="grid auto-cols-[minmax(132px,42%)] grid-flow-col gap-3 overflow-x-auto pb-2 md:auto-cols-fr md:overflow-visible md:pb-0">
        {options.map((option) => (
          <div key={option.id} data-selected={selected === option.id}
            style={option.accent ? { "--template-accent": option.accent } as CSSProperties : undefined}
            className="builder-template relative min-w-0 rounded-xl border bg-card p-2.5 sm:p-3">
            <div aria-hidden="true"><PaperViewport thumbnail>{renderSample(option.id)}</PaperViewport></div>
            <div className="mt-3 space-y-0.5">
              <p className="break-words text-sm font-semibold">{option.name}</p>
              <p id={`${galleryId}-${option.id}`} className="text-xs leading-snug text-muted-foreground">{option.description}</p>
            </div>
            {selected === option.id && <Check className="builder-icon absolute right-1.5 top-1.5 size-6 rounded-full border bg-card p-1" aria-hidden="true" />}
            <button type="button" aria-label={option.name} aria-describedby={`${galleryId}-${option.id}`} aria-pressed={selected === option.id} onClick={() => select(option.id)}
              className="absolute inset-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />
          </div>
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

export function BuilderNavigation({ view, onChange, review = false, editTarget }: {
  view: BuilderView; onChange: (view: BuilderView) => void; review?: boolean; editTarget?: string;
}) {
  return (
    <nav aria-label="Document workspace" className="sticky top-[var(--site-header-offset,72px)] z-20 scroll-mt-[var(--site-header-offset,72px)] rounded-xl border bg-background p-1 shadow-sm lg:hidden">
      <div className="flex gap-1">
        {views.slice(0, review ? 3 : 2).map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={view === id}
            onClick={(event) => {
              if (view === id && !editTarget) return;
              const navigation = event.currentTarget.closest("nav");
              onChange(id);
              window.requestAnimationFrame(() => {
                const target = editTarget ? document.getElementById(id === "form" ? editTarget : "document-preview") : navigation;
                target?.scrollIntoView({ block: "start" });
              });
            }}
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-1 text-xs font-medium text-muted-foreground hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
            <Icon className="size-4 shrink-0" aria-hidden="true" /> {label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export function revealDocumentPreview() {
  if (!window.matchMedia("(min-width: 1024px)").matches) {
    window.requestAnimationFrame(() => document.getElementById("document-preview")?.scrollIntoView({ block: "start" }));
  }
}

export function DocumentPreview({ children, actions, renderPaper, paperRef, sampleNote, templateName, className = "" }: {
  children: ReactNode; actions: ReactNode; renderPaper: (ref?: Ref<HTMLDivElement>) => ReactNode;
  paperRef: Ref<HTMLDivElement>; sampleNote?: string; templateName?: string; className?: string;
}) {
  const [fitPage, setFitPage] = useState(true);
  const zoomControls = (
    <div role="group" aria-label="Preview zoom" className="inline-flex gap-1 rounded-lg border bg-background p-1">
      <Button type="button" size="sm" variant={fitPage ? "secondary" : "ghost"} aria-pressed={fitPage} onClick={() => setFitPage(true)}>Fit page</Button>
      <Button type="button" size="sm" variant={fitPage ? "ghost" : "secondary"} aria-pressed={!fitPage} onClick={() => setFitPage(false)}>Fit width</Button>
    </div>
  );
  return (
    <section id="document-preview" aria-labelledby="document-preview-title" className={`min-w-0 scroll-mt-[calc(var(--site-header-offset,72px)+60px)] space-y-4 rounded-2xl border border-border/80 bg-card p-3 sm:p-5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="document-preview-title" className="flex items-center gap-2 font-semibold"><FileText className="builder-icon size-4 shrink-0" aria-hidden="true" /> Document preview</h2>
          {templateName && <p className="mt-1 text-xs text-muted-foreground">{templateName} · A4</p>}
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto [&>button]:min-h-10">{actions}</div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {zoomControls}
        <Dialog>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" size="sm"><Maximize2 className="size-4" /> Full screen</Button>
          </DialogTrigger>
          <DialogContent aria-describedby={undefined} className="document-preview-dialog w-[calc(100%-1rem)] max-w-5xl gap-3 rounded-2xl p-3 sm:p-5">
            <DialogTitle className="pr-8">Full document preview</DialogTitle>
            <div>{zoomControls}</div>
            {sampleNote && <p className="text-xs text-muted-foreground">{sampleNote}</p>}
            <PaperViewport fitPage={fitPage} expanded>{renderPaper()}</PaperViewport>
          </DialogContent>
        </Dialog>
      </div>
      {sampleNote && <p className="text-xs text-muted-foreground">{sampleNote}</p>}
      <PaperViewport fitPage={fitPage}>{renderPaper(paperRef)}</PaperViewport>
      {children}
    </section>
  );
}
