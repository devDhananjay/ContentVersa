import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Briefcase,
  Calculator,
  Clapperboard,
  Coins,
  CreditCard,
  Film,
  IndianRupee,
  Landmark,
  Medal,
  ReceiptIndianRupee,
  Shield,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Tv,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LocaleLink } from "@/components/i18n/locale-link";
import { cn } from "@/lib/utils";

export type ModuleSpotlightItem = {
  title: string;
  href: string;
  meta?: string;
  kicker?: string;
  icon?: LucideIcon;
};

function resolveSpotlightCardVisual(
  item: ModuleSpotlightItem,
  fallbackIcon: LucideIcon,
): { icon: LucideIcon; boxClass: string } {
  if (item.icon) {
    return { icon: item.icon, boxClass: "bg-primary/12 text-primary" };
  }
  const hay = `${item.href} ${item.title} ${item.meta ?? ""}`.toLowerCase();
  if (hay.includes("fraud") || hay.includes("scam")) {
    return { icon: ShieldAlert, boxClass: "bg-rose-500/12 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400" };
  }
  if (hay.includes("cibil") || hay.includes("credit")) {
    return { icon: CreditCard, boxClass: "bg-primary/10 text-primary" };
  }
  if (hay.includes("tax")) {
    return { icon: ReceiptIndianRupee, boxClass: "bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400" };
  }
  if (hay.includes("sip")) {
    return { icon: TrendingUp, boxClass: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400" };
  }
  if (hay.includes("emi")) {
    return { icon: Calculator, boxClass: "bg-cyan-500/12 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-400" };
  }
  if (hay.includes("term") || hay.includes("insurance")) {
    return { icon: Shield, boxClass: "bg-primary/10 text-primary" };
  }
  if (hay.includes("huid") || hay.includes("hallmark")) {
    return { icon: ShieldCheck, boxClass: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400" };
  }
  if (hay.includes("gold") || hay.includes("22k") || hay.includes("24k")) {
    return { icon: Coins, boxClass: "bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400" };
  }
  if (hay.includes("ott") || hay.includes("where-to-watch")) {
    return { icon: Tv, boxClass: "bg-purple-500/12 text-purple-600 dark:bg-purple-400/15 dark:text-purple-400" };
  }
  if (hay.includes("watchlist") || hay.includes("save for later")) {
    return { icon: Bookmark, boxClass: "bg-pink-500/12 text-pink-600 dark:bg-pink-400/15 dark:text-pink-400" };
  }
  if (hay.includes("checklist")) {
    return { icon: Clapperboard, boxClass: "bg-primary/10 text-primary" };
  }
  if (hay.includes("movie") || hay.includes("cineverse")) {
    return { icon: Film, boxClass: "bg-primary/10 text-primary" };
  }
  if (hay.includes("scheme") || hay.includes("loan")) {
    return { icon: Landmark, boxClass: "bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400" };
  }
  if (hay.includes("job") || hay.includes("exam") || hay.includes("sarkari")) {
    return { icon: Briefcase, boxClass: "bg-orange-500/12 text-orange-600 dark:bg-orange-400/15 dark:text-orange-400" };
  }
  if (hay.includes("sport") || hay.includes("cricket")) {
    return { icon: Medal, boxClass: "bg-cyan-500/12 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-400" };
  }
  if (hay.includes("/tools")) {
    return { icon: Wrench, boxClass: "bg-teal-500/12 text-teal-600 dark:bg-teal-400/15 dark:text-teal-400" };
  }
  if (hay.includes("money") || hay.includes("finance")) {
    return { icon: hay.includes("guide") ? Wallet : IndianRupee, boxClass: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400" };
  }
  if (hay.includes("guide")) {
    return { icon: BookOpen, boxClass: "bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400" };
  }
  return { icon: fallbackIcon, boxClass: "bg-primary/10 text-primary" };
}

type HomeModuleSpotlightProps = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  description: string;
  href: string;
  cta: string;
  icon: LucideIcon;
  accentClassName?: string;
  layout?: "grid" | "feature";
  items?: ModuleSpotlightItem[];
  children?: ReactNode;
  /** Soft tinted band for rhythm between neighbouring sections. */
  tint?: boolean;
};

/** Compact “peek” into a module so every hub shows a bit on the homepage. */
export function HomeModuleSpotlight({
  id,
  eyebrow,
  title,
  description,
  href,
  cta,
  icon: Icon,
  accentClassName,
  layout = "grid",
  items,
  children,
  tint = false,
}: HomeModuleSpotlightProps) {
  if (layout === "feature") {
    return (
      <section id={id} aria-labelledby={`${id}-title`} className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] py-3 md:py-4">
        <div className="grid overflow-hidden rounded-[1.75rem] border bg-card shadow-[var(--v2-shadow-sm)] lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
          <div className={cn(
            "flex min-w-0 flex-col justify-center border-b p-5 sm:p-7 lg:border-b-0 lg:border-r",
            tint ? "bg-primary/[0.045]" : "bg-muted/40",
          )}>
            <div className={cn("mb-3 inline-flex w-fit items-center gap-2 text-sm font-semibold", accentClassName)}>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border bg-card">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              {eyebrow}
            </div>
            <h2 id={`${id}-title`} className="text-balance font-display text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-tight tracking-tight">{title}</h2>
            <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-muted-foreground">{description}</p>
            <Button asChild variant="outline" className="mt-5 min-h-11 w-fit gap-2 rounded-full bg-card">
              <LocaleLink href={href}>{cta}<ArrowRight aria-hidden="true" className="size-4" /></LocaleLink>
            </Button>
          </div>
          <div className="my-auto min-w-0 p-4 sm:p-6">
            {children && <div className="mb-3">{children}</div>}
            {items?.length ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {items.map((item) => {
                  const { icon: ItemIcon, boxClass } = resolveSpotlightCardVisual(item, Icon);
                  return (
                    <li key={item.href} className="min-w-0">
                      <LocaleLink href={item.href} prefetch={false} className="group flex h-full min-h-[4rem] items-center gap-2.5 rounded-xl border bg-background/60 px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-muted/40">
                        <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", boxClass)}>
                          <ItemIcon aria-hidden="true" className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold leading-snug group-hover:text-primary">{item.title}</span>
                          {item.meta && <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{item.meta}</span>}
                        </span>
                        <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                      </LocaleLink>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 [content-visibility:auto] [contain-intrinsic-size:auto_420px]",
        tint && "border-y border-border/60 bg-muted/40"
      )}
    >
      <div className="container grid gap-y-6 py-10 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-4 md:gap-y-8 md:py-16">
        <div className="sm:col-start-1 sm:row-start-1">
          <div className="flex items-start gap-4">
            <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary sm:grid">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="v2-eyebrow">{eyebrow}</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight md:text-4xl">
                {title}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground md:text-base">
                {description}
              </p>
            </div>
          </div>
        </div>

        {children ? <div className="sm:col-span-2">{children}</div> : null}

        {items?.length ? (
          <div className={cn("grid gap-4 sm:col-span-2 sm:grid-cols-2", items.length > 2 && "lg:grid-cols-4")}>
            {items.map((item) => {
              const visual = resolveSpotlightCardVisual(item, Icon);
              const ItemIcon = visual.icon;
              return (
                <Link
                  key={item.href + item.title}
                  href={item.href}
                  className="v2-raised v2-lift group relative flex min-h-[8.5rem] flex-col justify-between overflow-hidden p-5"
                >
                  <div className="v2-aurora pointer-events-none opacity-40" aria-hidden />
                  <div className="relative space-y-1.5">
                    {item.kicker ? (
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent">
                        {item.kicker}
                      </p>
                    ) : null}
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
                          visual.boxClass,
                        )}
                      >
                        <ItemIcon className="h-4 w-4" />
                      </span>
                      <p className="min-w-0 flex-1 font-display text-base font-semibold leading-snug tracking-tight group-hover:text-primary sm:text-lg">
                        {item.title}
                      </p>
                    </div>
                  </div>
                  <div className="relative mt-4 flex items-end justify-between gap-2">
                    {item.meta ? (
                      <p className="text-xs text-muted-foreground">{item.meta}</p>
                    ) : (
                      <span />
                    )}
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : null}

        <Button asChild variant="outline" className="min-h-11 w-full gap-2 rounded-full sm:col-start-2 sm:row-start-1 sm:w-auto sm:self-end">
          <Link href={href}>
            {cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
