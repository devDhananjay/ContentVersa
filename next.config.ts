import type { NextConfig } from "next";
import { HTML_LIMITED_BOT_UA_RE } from "next/dist/shared/lib/router/utils/html-bots";
import { nextContentRedirects } from "./lib/seo/content-redirects";

const nextConfig: NextConfig = {
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  // The development toolbar sits over the mobile tab dock.
  devIndicators: false,
  output: "standalone",
  // The production host shares 1 GB of RAM with the database and other apps.
  cacheMaxMemorySize: 12 * 1024 * 1024,
  reactStrictMode: true,
  // Put canonicals, hreflang and robots directives in Googlebot's initial HTML head.
  htmlLimitedBots: new RegExp(`${HTML_LIMITED_BOT_UA_RE.source}|Googlebot`, "i"),
  serverExternalPackages: ["pdf-parse"],
  webpack(config) {
    // Module workers need a JavaScript MIME type when served by the production static host.
    config.module.rules.push({
      test: /pdf\.worker\.min\.mjs$/,
      dependency: "url",
      type: "asset/resource",
      generator: { filename: "static/media/[name].[contenthash:8].js" },
    });
    return config;
  },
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
    // A 10 MiB PDF needs extra room for multipart headers through middleware.
    middlewareClientMaxBodySize: 10 * 1024 * 1024 + 256 * 1024,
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
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/blog", destination: "/blogs", permanent: true },
      { source: "/hindi", destination: "/hi", permanent: true },
      { source: "/exams", destination: "/examverse", permanent: true },
      { source: "/admit-card", destination: "/sarkari-tracker", permanent: true },
      { source: "/sarkari-result", destination: "/sarkari-tracker", permanent: true },
      { source: "/gold-rate", destination: "/gold-rate-today", permanent: true },
      { source: "/panchang", destination: "/dailyverse", permanent: true },
      { source: "/weather", destination: "/dailyverse", permanent: true },
      { source: "/cricket", destination: "/sports", permanent: true },
      { source: "/nifty", destination: "/finance", permanent: true },
      { source: "/write-for-us", destination: "/write", permanent: true },
      { source: "/rss", destination: "/news-feed.xml", permanent: true },
      { source: "/feed", destination: "/news-feed.xml", permanent: true },
      { source: "/login", destination: "/auth/sign-in", permanent: true },
      { source: "/signup", destination: "/auth/sign-up", permanent: true },
      { source: "/docverse", destination: "/documentverse", permanent: true },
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
    // AdSense + GA4/gtag + Firebase messaging + Cloudinary/S3 assets need these origins.
    // 'unsafe-inline' kept for Next.js inline scripts/styles and AdSense bootstraps;
    // tighten further only after nonce-based CSP migration.
    const contentSecurityPolicy = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      // Safari upgrades even loopback assets when this header is sent over dev HTTP.
      ...(process.env.NODE_ENV === "production" ? ["upgrade-insecure-requests"] : []),
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' https://checkout.razorpay.com https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://partner.googleadservices.com https://ep2.adtrafficquality.google",
      // Tool export previews read same-device Blob and inline data URLs before sign-in.
      `connect-src 'self' blob: data: https: wss:${process.env.NODE_ENV === "development" ? " ws://localhost:3101 ws://127.0.0.1:3101" : ""}`,
      "frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://www.googletagmanager.com https://pagead2.googlesyndication.com https://ep2.adtrafficquality.google",
      "worker-src 'self' blob:",
      "media-src 'self' blob: https:",
      "manifest-src 'self'",
    ].join("; ");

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
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(self)" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
        ],
      },
      {
        source: "/firebase-messaging-sw.js",
        headers: [{
          key: "Content-Security-Policy",
          value: "default-src 'self'; script-src 'self' https://www.gstatic.com; connect-src 'self' https://firebaseinstallations.googleapis.com https://fcmregistrations.googleapis.com",
        }],
      },
    ];
  },
};

export default nextConfig;
