"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Bookmark, BriefcaseBusiness, Clock, FileText, Gem, GraduationCap, RotateCcw, Wallet } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import {
  FAVORITE_TOOLS, RECENT_TOOLS, isStorableToolPath, readToolPaths, recordRecentTool, saveToolPaths,
} from "@/components/tools/tool-directory-storage";
import { UniversalToolSearch } from "@/components/tools/universal-tool-search";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { AppLocale } from "@/lib/i18n/config";
import { getUnifiedToolCatalog } from "@/lib/tools/catalog";
import { cn } from "@/lib/utils";

const PREF_KEY = "cv.home-workflow.v1";

const workflows = [
  {
    id: "documents",
    icon: FileText,
    label: { en: "Documents", hi: "दस्तावेज़" },
    task: { en: "Get a file ready to upload", hi: "अपलोड के लिए फ़ाइल तैयार करें" },
    shortcuts: [
      { path: "/tools/merge-pdf", en: "Merge PDFs", hi: "PDF जोड़ें" },
      { path: "/tools/compress-pdf", en: "Reduce PDF size", hi: "PDF का आकार घटाएँ" },
      { path: "/tools/docverse/compress-image-20kb", en: "Make a 20 KB photo", hi: "20 KB फ़ोटो बनाएँ" },
    ],
    guide: "/guides/jobs/fix-pdf-rejected-by-online-form",
  },
  {
    id: "exams",
    icon: GraduationCap,
    label: { en: "Exams", hi: "परीक्षा" },
    task: { en: "Prepare an exam application", hi: "परीक्षा का आवेदन तैयार करें" },
    shortcuts: [
      { path: "/jobs/tools/exam-age-eligibility", en: "Check age eligibility", hi: "आयु पात्रता जाँचें" },
      { path: "/tools/docverse/exam-documents", en: "Prepare photos and documents", hi: "फ़ोटो और दस्तावेज़ तैयार करें" },
      { path: "/tools/docverse/resize-signature", en: "Resize a signature", hi: "हस्ताक्षर का आकार बदलें" },
    ],
    guide: "/guides/jobs/how-to-prepare-signature-for-ssc-application",
  },
  {
    id: "sellers",
    icon: BriefcaseBusiness,
    label: { en: "Business", hi: "कारोबार" },
    task: { en: "Review a marketplace sale", hi: "मार्केटप्लेस की बिक्री जाँचें" },
    shortcuts: [
      { path: "/tools/business/marketplace-seller-profit", en: "Estimate selling margin", hi: "बिक्री मार्जिन का अनुमान लगाएँ" },
      { path: "/tools/business/marketplace-seller-payout", en: "Reconcile a payout", hi: "सेलर पेआउट मिलाएँ" },
      { path: "/tools/business/invoice-generator", en: "Create an invoice", hi: "इनवॉइस बनाएँ" },
    ],
    guide: "/guides/money/reconcile-marketplace-settlement-csv",
  },
  {
    id: "salary",
    icon: Wallet,
    label: { en: "Salary", hi: "सैलरी" },
    task: { en: "Evaluate a salary offer", hi: "सैलरी ऑफ़र समझें" },
    shortcuts: [
      { path: "/tools/finance/ctc-salary-breakup", en: "Estimate take-home pay", hi: "इन-हैंड सैलरी का अनुमान लगाएँ" },
      { path: "/tools/finance/salary-hike", en: "Calculate the raise", hi: "सैलरी में बढ़ोतरी निकालें" },
      { path: "/tools/salary-tax-calculator", en: "Compare tax regimes", hi: "टैक्स रेजीम की तुलना करें" },
    ],
    guide: "/guides/money/how-to-calculate-in-hand-salary-india",
  },
  {
    id: "gold",
    icon: Gem,
    label: { en: "Gold", hi: "सोना" },
    task: { en: "Compare jewellery before buying", hi: "खरीदने से पहले गहनों की तुलना करें" },
    shortcuts: [
      { path: "/goldverse/calculators/jewellery-price-bill", en: "Check a jewellery bill", hi: "गहनों का बिल जाँचें" },
      { path: "/goldverse/calculators/compare-jeweller-quotes", en: "Compare two jeweller quotes", hi: "दो ज्वेलर के कोटेशन की तुलना करें" },
    ],
    guide: "/guides/money/compare-jeweller-quotes-by-line-item",
  },
] as const;

type Workflow = (typeof workflows)[number];
type WorkflowId = Workflow["id"];

function readWorkflow(): WorkflowId | undefined {
  try {
    const saved = localStorage.getItem(PREF_KEY);
    return workflows.find(({ id }) => id === saved)?.id;
  } catch {
    return undefined;
  }
}

function ToolPin({ path, label, saved, onToggle, locale }: {
  path: string;
  label: string;
  saved: boolean;
  onToggle: (path: string) => void;
  locale: AppLocale;
}) {
  return (
    <button
      type="button"
      aria-label={locale === "hi" ? `${label} सहेजें` : `Save ${label}`}
      title={locale === "hi" ? "सहेजें या हटाएँ" : "Save or remove from saved tools"}
      aria-pressed={saved}
      onClick={() => onToggle(path)}
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        saved ? "text-primary" : "text-muted-foreground",
      )}
    >
      <Bookmark aria-hidden="true" className={cn("size-4", saved && "fill-current")} />
    </button>
  );
}

export function HomeTaskDesk({ locale, disabledPaths }: { locale: AppLocale; disabledPaths: string[] }) {
  const isHi = locale === "hi";
  const [preferred, setPreferred] = useState<WorkflowId>();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);

  const disabled = useMemo(() => new Set(disabledPaths), [disabledPaths]);
  const availableTools = useMemo(
    () => getUnifiedToolCatalog().filter(({ path }) => !disabled.has(path)),
    [disabled],
  );
  const toolsByPath = useMemo(() => new Map(availableTools.map((tool) => [tool.path, tool])), [availableTools]);
  const availableWorkflows = workflows.filter(({ shortcuts }) => shortcuts.some(({ path }) => toolsByPath.has(path)));
  const availableRecents = recents.filter((path) => toolsByPath.has(path));
  const lastTool = availableRecents[0];
  const recentWorkflow = availableWorkflows.find(({ shortcuts }) => shortcuts.some(({ path }) => path === lastTool));
  const active = availableWorkflows.find(({ id }) => id === preferred) ?? recentWorkflow ?? availableWorkflows[0];

  const savedSet = new Set(favorites);
  const savedTools = favorites.filter((path) => toolsByPath.has(path) && path !== lastTool).slice(0, 6);
  const recentTools = availableRecents.slice(1).filter((path) => !savedSet.has(path)).slice(0, 4);
  const labels = new Map<string, string>(workflows.flatMap(({ shortcuts }) => [...shortcuts]).map((step) => [step.path, step[locale]] as const));
  const toolLabel = (path: string) => labels.get(path) ?? toolsByPath.get(path)?.shortName ?? path;
  const workflowSteps = recentWorkflow?.shortcuts ?? [];
  const lastStepIndex = workflowSteps.findIndex(({ path }) => path === lastTool);
  const nextTool = [...workflowSteps.slice(lastStepIndex + 1), ...workflowSteps.slice(0, lastStepIndex)]
    .find(({ path }) => toolsByPath.has(path) && !savedSet.has(path) && !recentTools.includes(path));
  const nextIsInActiveWorkflow = recentWorkflow?.id === active?.id;

  useEffect(() => {
    const load = () => {
      setPreferred(readWorkflow());
      setFavorites(readToolPaths(FAVORITE_TOOLS));
      setRecents(readToolPaths(RECENT_TOOLS));
    };
    load();
    window.addEventListener("storage", load);
    window.addEventListener("pageshow", load);
    return () => {
      window.removeEventListener("storage", load);
      window.removeEventListener("pageshow", load);
    };
  }, []);

  function choose(id: WorkflowId) {
    setPreferred(id);
    try { localStorage.setItem(PREF_KEY, id); } catch { /* Keep the current selection in memory. */ }
  }

  function toggleFavorite(path: string) {
    if (!toolsByPath.has(path) || !isStorableToolPath(path)) return;
    const removing = favorites.includes(path);
    const next = removing ? favorites.filter((item) => item !== path) : [path, ...favorites].slice(0, 80);
    setFavorites(next);
    saveToolPaths(FAVORITE_TOOLS, next);
    if (!removing) trackToolEvent("tool_favourited", { tool_slug: path.slice(1), module_hub: "home" });
  }

  function visit(path: string) {
    const updated = recordRecentTool(path, recents);
    setRecents(updated);
  }

  return (
    <section id="home-task-desk" aria-labelledby="tool-audiences-title" className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] py-8 md:py-10">
      <div className="space-y-5 rounded-3xl border border-border/70 bg-card/90 p-4 shadow-sm sm:p-6 md:p-8">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 id="tool-audiences-title" className="font-display text-2xl font-bold tracking-tight md:text-3xl">
            {isHi ? "आज आपको क्या करना है?" : "What do you need to do?"}
          </h2>
          <LocaleLink href="/tools/all" prefetch={false} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
            {isHi ? "सभी टूल देखें" : "Browse all tools"} <ArrowUpRight aria-hidden="true" className="size-4" />
          </LocaleLink>
        </header>

        <UniversalToolSearch available={availableTools} onVisit={visit} savedPaths={favorites} onToggleSaved={toggleFavorite} />

        <div className={cn("grid gap-3", active && "lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]")}>
          {active && (
            <div className="min-w-0 space-y-3 rounded-2xl border border-border/70 bg-background/65 p-3.5 sm:p-4">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={isHi ? "काम चुनें" : "Choose a task"}>
                {availableWorkflows.map(({ id, label, icon: Icon }) => (
                  <button key={id} type="button" aria-pressed={active.id === id} aria-controls="home-workflow-tools" onClick={() => choose(id)}
                    className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3 sm:text-sm",
                      active.id === id ? "border-primary/30 bg-primary/10 text-primary" : "border-border/70 bg-card text-muted-foreground hover:bg-muted")}>
                    <Icon aria-hidden="true" className="size-4 shrink-0" /> {label[locale]}
                  </button>
                ))}
              </div>
              <div id="home-workflow-tools" className="space-y-2">
                <h3 className="font-display text-lg font-semibold">{active.task[locale]}</h3>
                <ul className="divide-y divide-border/65">
                  {active.shortcuts.filter(({ path }) => toolsByPath.has(path)).map((step) => (
                    <li key={step.path} className="flex items-center gap-1">
                      <LocaleLink href={step.path} prefetch={false} onClick={() => {
                        visit(step.path);
                        trackToolEvent("audience_entry_clicked", { tool_slug: step.path.slice(1), module_hub: active.id });
                      }} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 text-sm font-medium hover:bg-muted hover:text-primary">
                        <span className="flex-1">
                          {nextIsInActiveWorkflow && nextTool?.path === step.path && (
                            <span className="block text-xs font-semibold text-primary">{isHi ? "आगे आज़माएँ" : "Try next"}</span>
                          )}
                          {step[locale]}
                        </span>
                        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
                      </LocaleLink>
                      <ToolPin path={step.path} label={step[locale]} saved={savedSet.has(step.path)} onToggle={toggleFavorite} locale={locale} />
                    </li>
                  ))}
                </ul>
                <LocaleLink href={active.guide} locale="en" prefetch={false} className="inline-flex min-h-11 items-center px-1.5 text-sm font-medium text-primary hover:underline">
                  {isHi ? <span lang="hi">गाइड पढ़ें (अंग्रेज़ी)</span> : "Read the guide"}
                </LocaleLink>
              </div>
            </div>
          )}

            <aside aria-labelledby="home-saved-heading" className="min-w-0 space-y-4 rounded-2xl border border-border/70 bg-muted/20 p-3.5 sm:p-4">
              {lastTool && (
                <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-x-2">
                    <h3 className="flex items-center gap-2 font-display text-base font-semibold">
                      <RotateCcw aria-hidden="true" className="size-4 text-primary" />
                      {isHi ? "जहाँ छोड़ा था" : "Pick up where you left off"}
                    </h3>
                    <button type="button" onClick={() => { saveToolPaths(RECENT_TOOLS, []); setRecents([]); }} className="min-h-9 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
                      {isHi ? "इतिहास साफ़ करें" : "Clear history"}
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <LocaleLink href={lastTool} onClick={() => visit(lastTool)} prefetch={false} className="flex min-h-11 flex-1 items-center justify-between gap-2 rounded-lg border border-primary/20 bg-background px-3 text-sm font-semibold text-primary hover:bg-primary/10">
                      {toolLabel(lastTool)} <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                    </LocaleLink>
                    <ToolPin path={lastTool} label={toolLabel(lastTool)} saved={savedSet.has(lastTool)} onToggle={toggleFavorite} locale={locale} />
                  </div>
                  {nextTool && !nextIsInActiveWorkflow && (
                    <LocaleLink href={nextTool.path} onClick={() => visit(nextTool.path)} prefetch={false} className="inline-flex min-h-10 flex-wrap items-center gap-x-1.5 rounded-lg px-1 text-sm hover:text-primary">
                      <span className="text-muted-foreground">{isHi ? "आगे आज़माएँ" : "Try next"}</span>
                      <span className="font-medium underline underline-offset-2">{nextTool[locale]}</span>
                    </LocaleLink>
                  )}
                </div>
              )}
              <div>
                <h3 id="home-saved-heading" className="flex items-center gap-2 font-display text-lg font-semibold">
                  <Bookmark aria-hidden="true" className="size-4 text-primary" />{isHi ? "सहेजे गए टूल" : "Saved tools"}
                </h3>
                {savedTools.length > 0 ? (
                  <ul className="mt-2 divide-y divide-border/60">
                    {savedTools.map((path) => (
                      <li key={path} className="flex items-center gap-1">
                        <LocaleLink href={path} onClick={() => visit(path)} prefetch={false} className="flex min-h-11 flex-1 items-center text-sm font-medium hover:text-primary hover:underline">{toolLabel(path)}</LocaleLink>
                        <ToolPin path={path} label={toolLabel(path)} saved onToggle={toggleFavorite} locale={locale} />
                      </li>
                    ))}
                  </ul>
                ) : !lastTool || !savedSet.has(lastTool) ? (
                  <p className="mt-2 text-sm text-muted-foreground">{isHi ? "अगली बार जल्दी खोलने के लिए टूल सहेजें।" : "Save a tool to find it here next time."}</p>
                ) : null}
              </div>
              {recentTools.length > 0 && (
                <div className="border-t border-border/65 pt-3">
                  <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Clock aria-hidden="true" className="size-4 text-primary" />{isHi ? "हाल में खोले गए" : "Recently opened"}</h3>
                  <ul className="flex flex-wrap gap-1.5">
                    {recentTools.map((path) => (
                      <li key={path}><LocaleLink href={path} onClick={() => visit(path)} prefetch={false} className="inline-flex min-h-10 items-center rounded-full border border-border bg-background px-3 text-xs font-medium hover:border-primary/50 hover:text-primary">{toolLabel(path)}</LocaleLink></li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-xs text-muted-foreground">{isHi ? "इस ब्राउज़र में सहेजा जाता है।" : "Stored in this browser."}</p>
            </aside>
        </div>
      </div>
    </section>
  );
}
