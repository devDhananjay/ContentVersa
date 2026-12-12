import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SessionProvider } from "@/components/auth/use-session";
import { BookmarkStatusProvider } from "@/components/blog/bookmark-status-provider";
import { SiteHeader } from "@/components/site/site-header";
import { ChristmasSiteDecor } from "@/components/site/christmas-site-decor";
import { Footer } from "@/components/site/footer";
import { MobileNav } from "@/components/site/mobile-nav";
import { AppEffects } from "@/components/app-effects";
import { SkipToMainLink } from "@/components/a11y/skip-to-main-link";
import { Toaster } from "sonner";
import { buildMetadata } from "@/lib/seo";
import { BrandingHead } from "@/components/site/branding-head";
import { AdSenseSiteScript } from "@/components/ads/adsense-site-script";
import { PageLevelAds } from "@/components/ads/page-level-ads";
import { VignetteJsLeakGuard } from "@/components/ads/vignette-js-leak-guard";
import { VignetteChromePolish } from "@/components/ads/vignette-chrome-polish";
import { AdSenseAnchorSuppress } from "@/components/ads/adsense-anchor-suppress";
import { GoogleAdsTag } from "@/components/ads/google-ads-tag";
import { HtmlLangSync } from "@/components/i18n/html-lang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { htmlLang } from "@/lib/i18n/config";

/** Body / UI — Fontshare Satoshi (self-hosted). */
const satoshi = localFont({
  src: [
    { path: "./fonts/satoshi-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/satoshi-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/satoshi-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({});
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b12" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getRequestLocale();
  return (
    <html lang={htmlLang(locale)} suppressHydrationWarning>
      <head>
        <BrandingHead />
        <GoogleAdsTag />
        <AdSenseSiteScript />
        {/* Bottom Anchor OFF in code; AdSenseAnchorSuppress kills leftover Auto Ads bars */}
        <PageLevelAds />
      </head>
      <body
        className={`${satoshi.variable} font-sans antialiased min-h-screen min-w-0 flex flex-col`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <SessionProvider>
          <BookmarkStatusProvider>
          <VignetteJsLeakGuard />
          <VignetteChromePolish />
          <AdSenseAnchorSuppress />
          <SkipToMainLink />
          <HtmlLangSync />
          {/*
            Content-sized shell only — no min-h-0 / overflow-x-hidden / flex height trap.
            Document scroll lives on html (see globals.css).
          */}
          <div id="site-content" className="flex min-h-screen flex-col min-w-0 w-full max-w-full">
            <SiteHeader />
            {/* Christmas jhalar + snow site-wide; swap for New Year style later */}
            <ChristmasSiteDecor />
            <main
              id="main-content"
              tabIndex={-1}
              className="flex-1 pt-[var(--site-header-offset)] pb-8 outline-none"
            >
              {children}
            </main>
            <Footer />
            <MobileNav />
          </div>
          <AppEffects />
          <Toaster richColors position="top-center" closeButton />
          </BookmarkStatusProvider>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
