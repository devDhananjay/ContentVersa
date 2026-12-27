"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { stripLocalePrefix } from "@/lib/i18n/config";
import { StickyWhatsAppShare } from "@/components/blog/sticky-whatsapp-share";

/**
 * Renders the floating "Share on WhatsApp" pill on public pages that do not
 * already mount a page-specific StickyWhatsAppShare (such as /blog/[slug]).
 */
export function GlobalWhatsAppShare() {
  const pathname = usePathname();
  const [shareMeta, setShareMeta] = React.useState<{ url: string; title: string } | null>(null);

  const path = stripLocalePrefix(pathname || "/");
  const isAdmin = path === "/admin" || path.startsWith("/admin/");
  const isBlogDetail = path.startsWith("/blog/") && path.length > "/blog/".length;

  React.useEffect(() => {
    if (isAdmin || isBlogDetail) {
      setShareMeta(null);
      return;
    }
    const updateMeta = () => {
      const title = document.title?.replace(/\s*[|–-]\s*ContentVerse.*$/i, "").trim() || "ContentVerse India";
      setShareMeta({ url: window.location.href, title });
    };
    updateMeta();
    const timer = window.setTimeout(updateMeta, 150);
    return () => window.clearTimeout(timer);
  }, [isAdmin, isBlogDetail, pathname]);

  if (isAdmin || isBlogDetail || !shareMeta) return null;
  return <StickyWhatsAppShare url={shareMeta.url} title={shareMeta.title} />;
}
