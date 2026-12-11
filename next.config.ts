import type { NextConfig } from "next";
import { HTML_LIMITED_BOT_UA_RE } from "next/dist/shared/lib/router/utils/html-bots";
import { nextContentRedirects } from "./lib/seo/content-redirects";

const nextConfig: NextConfig = {
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  output: "standalone",
  reactStrictMode: true,
  // Put canonicals, hreflang and robots directives in Googlebot's initial HTML head.
  htmlLimitedBots: new RegExp(`${HTML_LIMITED_BOT_UA_RE.source}|Googlebot`, "i"),
  serverExternalPackages: ["pdf-parse"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "source.unsplash.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "api.dicebear.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "cdn.contentverse.app" },
      { protocol: "https", hostname: "*.s3.ap-south-1.amazonaws.com" },
      { protocol: "https", hostname: "*.s3.amazonaws.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
      { protocol: "https", hostname: "www.cricbuzz.com" },
      { protocol: "https", hostname: "cricbuzz.com" },
      { protocol: "https", hostname: "image.tmdb.org" },
      { protocol: "https", hostname: "www.freetogame.com" },
      { protocol: "https", hostname: "ph-files.imgix.net" },
      { protocol: "https", hostname: "opengraph.githubassets.com" },
      { protocol: "https", hostname: "cdn-thumbnails.huggingface.co" },
      { protocol: "https", hostname: "ychef.files.bbci.co.uk" },
      { protocol: "https", hostname: "**.bbci.co.uk" },
      { protocol: "https", hostname: "static.toiimg.com" },
      { protocol: "https", hostname: "timesofindia.indiatimes.com" },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "date-fns"],
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/hi/:path*", destination: "/:path*" }] };
  },
  async redirects() {
    return [
      // Collapse www → apex so crawl equity isn't split (canonical alone isn't enough).
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.contentverse.co.in" }],
        destination: "https://contentverse.co.in/:path*",
        permanent: true,
      },
      {
        source: "/jewellers",
        destination: "/goldverse",
        permanent: true,
      },
      {
        source: "/jewellers/:path*",
        destination: "/goldverse",
        permanent: true,
      },
      {
        source: "/api/jewellers/:path*",
        destination: "/api/goldverse/:path*",
        permanent: true,
      },
      // Old jewellers deep links that were rewritten to missing /goldverse/* paths
      {
        source: "/goldverse/rates",
        destination: "/goldverse",
        permanent: true,
      },
      {
        source: "/goldverse/hallmark",
        destination: "/huid-verification",
        permanent: true,
      },
      {
        source: "/goldverse/huid",
        destination: "/huid-verification",
        permanent: true,
      },
      // Old/orphan discover hub — detail pages live at /discover/[category]/[id]
      {
        source: "/discover",
        destination: "/blogs",
        permanent: true,
      },
      // P2 vanity SEO aliases — permanent redirects only
      {
        source: "/movies",
        destination: "/cineverse",
        permanent: true,
      },
      {
        source: "/movies/:path*",
        destination: "/cineverse/:path*",
        permanent: true,
      },
      {
        source: "/movie/:id",
        destination: "/cineverse/movie/:id",
        permanent: true,
      },
      ...nextContentRedirects(),
    ];
  },
  async headers() {
    return [
      {
        source: "/ads.txt",
        headers: [
          { key: "Content-Type", value: "text/plain; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        source: "/videos/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(self)" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
        ],
      },
    ];
  },
};

export default nextConfig;
