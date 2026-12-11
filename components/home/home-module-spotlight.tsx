import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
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
    return { icon: CreditCard, boxClass: "bg-blue-500/12 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400" };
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
    return { icon: Shield, boxClass: "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400" };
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
    return { icon: Clapperboard, boxClass: "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400" };
  }
  if (hay.includes("movie") || hay.includes("cineverse")) {
    return { icon: Film, boxClass: "bg-blue-500/12 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400" };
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
  /** Kept for backwards compatibility; the editorial theme uses one accent. */
  accentClassName?: string;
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
  items,
  children,
  tint = false,
}: HomeModuleSpotlightProps) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 [content-visibility:auto] [contain-intrinsic-size:auto_420px]",
        tint && "border-y border-border/60 bg-muted/40"
      )}
    >
      <div className="container py-12 md:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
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
          <Link href={href} className="hidden sm:block">
            <Button variant="outline" size="sm" className="gap-2 rounded-full">
              {cta} <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {children}

        {items?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : null}

        <div className="mt-6 sm:hidden">
          <Link href={href}>
            <Button variant="gradient" className="w-full gap-2">
              {cta} <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
