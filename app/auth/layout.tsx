import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AuthVersieScene } from "@/components/auth/auth-versie-scene";
import { Logo } from "@/components/site/logo";
import { buildMetadata } from "@/lib/seo";
import { getSiteLogoUrl } from "@/lib/branding/site-logo";
import { getPlatformStats, platformStatItems } from "@/lib/data/platform-stats";
import styles from "./auth-layout.module.css";

export const metadata: Metadata = buildMetadata({
  title: "Sign in",
  description: "Sign in to your ContentVerse India account.",
  noIndex: true,
});

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const [logoSrc, stats] = await Promise.all([getSiteLogoUrl(), getPlatformStats()]);
  const statRows = platformStatItems(stats);

  return (
    <div className={`${styles.layout} grid lg:grid-cols-2`}>
      <div className={`${styles.panel} relative hidden overflow-hidden px-12 py-10 lg:flex xl:px-14`}>
        <div className={styles.panelInner}>
          <Logo src={logoSrc} size="lg" immersive />
          <div className={styles.scene} aria-hidden="true">
            <AuthVersieScene />
          </div>
          <div>
            <h2 className="max-w-xl font-display text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
              Discover more. <span className="text-violet-200">Do more.</span>
            </h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-white/80">
              Use everyday tools, catch up on news and cricket, explore guides and government schemes, or share a story of your own.
            </p>
            {statRows.length > 0 && (
              <dl className="mt-6 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/20 pt-4">
                {statRows.map((stat) => (
                  <div key={stat.label} className="flex flex-col-reverse">
                    <dt className="text-xs text-white/75">{stat.label}</dt>
                    <dd className="font-display text-2xl font-extrabold text-violet-100">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
      <div className="relative flex flex-col bg-gradient-to-b from-[hsl(var(--saffron)/0.06)] via-background to-background">
        <div className="flex items-center justify-between p-5 lg:hidden">
          <Logo src={logoSrc} />
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-[#e5d9c7] bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm dark:border-white/10">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Home
          </Link>
        </div>
        <div className="hidden items-center justify-end px-10 pt-6 lg:flex">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-[#e5d9c7] bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm transition hover:border-[#d8b98e] dark:border-white/10">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to home
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center p-5 lg:p-10">
          <div className="w-full max-w-md rounded-[1.75rem] border border-[#e5d9c7] bg-card p-6 shadow-[0_18px_50px_-28px_rgba(73,52,28,0.35)] sm:p-8 dark:border-white/10 dark:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.8)]">
            {children}
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 p-6 text-center text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
          <span>
            By continuing you agree to our{" "}
            <Link href="/terms" className="underline hover:text-foreground">Terms</Link> and{" "}
            <Link href="/privacy" className="underline hover:text-foreground">Privacy Policy</Link>.
          </span>
        </div>
      </div>
    </div>
  );
}
