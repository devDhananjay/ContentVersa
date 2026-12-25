import Link from "next/link";
import type { Metadata } from "next";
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
            <div className={styles.sceneImage} />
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
      <div className="flex flex-col">
        <div className="lg:hidden p-6">
          <Logo src={logoSrc} />
        </div>
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
        <div className="p-6 text-center text-xs text-muted-foreground">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline">Terms</Link> and{" "}
          <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </div>
      </div>
    </div>
  );
}
