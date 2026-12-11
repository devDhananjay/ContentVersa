import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

/**
 * Restrict crawling of private surfaces and already-excluded public feeds.
 * Other thin public pages use page-level noindex.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        // AdSense crawler must never be blocked (ads.txt + ad eligibility).
        userAgent: "Mediapartners-Google",
        allow: "/",
      },
      {
        userAgent: "AdsBot-Google",
        allow: "/",
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/admin",
          "/api",
          "/auth/",
          "/discover",
          "/reels",
          "/leaderboard",
          "/hi/dashboard",
          "/hi/admin",
          "/hi/api",
          "/hi/auth/",
          "/hi/discover",
          "/hi/reels",
          "/hi/leaderboard",
        ],
      },
    ],
    sitemap: [`${SITE.url}/sitemap-index.xml`, `${SITE.url}/sitemap.xml`, `${SITE.url}/news-sitemap.xml`, `${SITE.url}/tools-sitemap.xml`],
  };
}
