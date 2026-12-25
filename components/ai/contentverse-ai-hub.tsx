"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ExternalLink,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  CV_AI_FAQS,
  CV_AI_MODES,
  getCvAiMode,
  type CvAiMode,
  type CvAiModeId,
} from "@/lib/ai/cv-ai-modes";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { cn } from "@/lib/utils";

const AI_MODE_I18N_PREFIX: Record<CvAiModeId, string> = {
  ask: "ask",
  summarize: "summarize",
  explain: "explain",
  compare: "compare",
  resume: "resume",
  finance: "finance",
  pdf: "pdf",
  "bank-statement": "bank",
  screenshot: "ocr",
};

function localizedMode(
  mode: CvAiMode,
  t: (path: string, fallback?: string) => string
) {
  const p = AI_MODE_I18N_PREFIX[mode.id];
  return {
    title: t(`aiModes.${p}Title`, mode.title),
    description: t(`aiModes.${p}Desc`, mode.description),
    placeholder: t(`aiModes.${p}Placeholder`, mode.placeholder),
  };
}

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: { label: string; href: string }[];
};

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export function ContentVerseAiHub() {
  const { t } = useDictionary();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const modeId = (searchParams.get("mode") || "ask") as CvAiModeId;
  const mode = getCvAiMode(modeId);
  const modeUi = localizedMode(mode, t);

  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMessages([]);
    setInput("");
  }, [mode.id]);

  React.useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  function selectMode(id: CvAiModeId) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("mode", id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  async function send(text?: string) {
    const message = (text ?? input).trim();
    if (!message || busy) return;

    if (mode.kind === "tool" && mode.toolHref) {
      window.location.href = mode.toolHref;
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: message,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setBusy(true);

    try {
      const history = [...messages, userMsg].slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, mode: mode.id, history }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reply?: string;
        links?: { label: string; href: string }[];
        error?: string;
      };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "AI request failed");
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply!,
          links: data.links,
        },
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ContentVerse India AI failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CV_AI_MODES.map((m) => {
          const Icon = m.icon;
          const active = m.id === mode.id;
          const card = localizedMode(m, t);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => selectMode(m.id)}
              className={cn(
                "group rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5",
                active
                  ? "border-[hsl(var(--saffron)/0.55)] bg-gradient-to-br from-[#FAF7F1] to-[#F3ECE0] dark:from-[#1E1F2B] dark:to-[#15161F] shadow-md"
                  : "border-border/70 bg-card/70 hover:border-[hsl(var(--saffron)/0.35)] hover:bg-card"
              )}
            >
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[hsl(var(--accent))] dark:text-[hsl(var(--saffron))]">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[hsl(var(--saffron)/0.14)]">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                {m.shortTitle}
              </span>
              <p className="mt-2 font-display text-base font-semibold tracking-tight text-foreground">
                {card.title}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground leading-relaxed">
                {card.description}
              </p>
            </button>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-3xl border-[1.5px] border-border/80 bg-gradient-to-br from-[#FAF7F1] via-card to-card dark:from-[#181924] dark:via-card dark:to-card shadow-[0_18px_44px_-18px_rgba(24,24,32,0.18)]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 bg-gradient-to-r from-[hsl(var(--saffron)/0.1)] to-transparent px-5 py-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[hsl(var(--accent))] dark:text-[hsl(var(--saffron))]">
              <Sparkles className="h-3.5 w-3.5" />
              ContentVerse India AI · {modeUi.title}
            </p>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {modeUi.description}
            </p>
          </div>
          {mode.toolHref ? (
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href={mode.toolHref}>
                {mode.toolLabel || "Open tool"}
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : null}
        </div>

        {mode.kind === "tool" ? (
          <div className="space-y-4 px-5 py-8">
            <p className="text-sm text-muted-foreground">
              This mode opens a dedicated ContentVerse India tool for uploads and structured
              results:
            </p>
            <ul className="space-y-2 text-sm">
              {mode.examples.map((ex) => (
                <li key={ex} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                  {ex}
                </li>
              ))}
            </ul>
            <Button asChild variant="gradient" className="gap-2">
              <Link href={mode.toolHref!}>
                {mode.toolLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div ref={listRef} className="max-h-[420px] space-y-3 overflow-y-auto px-5 py-4">
              {messages.length === 0 ? (
                <div className="space-y-3 py-4">
                  <p className="text-sm text-muted-foreground">{t("aiModes.tryExample")}:</p>
                  <div className="flex flex-wrap gap-2">
                    {mode.examples.map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => send(ex)}
                        className="rounded-full border border-violet-600/30 bg-violet-600/10 px-3 py-1.5 text-left text-xs font-medium text-violet-900 hover:bg-violet-600/15 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-100 dark:hover:bg-violet-500/25"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                    m.role === "user"
                      ? "ml-auto bg-violet-500/20 text-foreground"
                      : "mr-auto border border-border/50 bg-muted/20 text-muted-foreground"
                  )}
                >
                  {renderInline(m.content)}
                  {m.links?.length ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.links.map((l) => (
                        <Link
                          key={l.href}
                          href={l.href}
                          className="inline-flex items-center gap-1 rounded-full border border-violet-600/30 px-2 py-0.5 text-[11px] font-medium text-violet-800 hover:bg-violet-600/10 dark:border-violet-500/30 dark:text-violet-200 dark:hover:bg-violet-500/15"
                        >
                          {l.label}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
              {busy ? (
                <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t("aiModes.thinking")}
                </p>
              ) : null}
            </div>

            <form
              className="flex gap-2 border-t border-border/40 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={modeUi.placeholder}
                rows={3}
                className="min-h-[76px] flex-1 resize-y rounded-2xl border border-border/60 bg-background/80 px-3.5 py-2.5 text-sm outline-none ring-violet-500/30 placeholder:text-muted-foreground focus:ring-2"
              />
              <Button
                type="submit"
                variant="gradient"
                loading={busy}
                disabled={!input.trim()}
                className="h-auto self-end gap-1.5 px-4"
              >
                {!busy && <Send className="h-4 w-4" aria-hidden="true" />}
                {t("aiModes.send")}
              </Button>
            </form>
          </>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          Why ContentVerse India AI
        </h2>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Not just a chatbot — modes that connect to real ContentVerse India products: MoneyVerse
          bank PDFs & screenshot OCR, finance calculators, jobs, and India guides.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold tracking-tight">FAQ</h2>
        <div className="space-y-2">
          {CV_AI_FAQS.map((f) => (
            <div
              key={f.question}
              className="rounded-xl border border-border/50 bg-muted/15 px-4 py-3"
            >
              <h3 className="text-sm font-semibold">{f.question}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
