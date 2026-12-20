"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"]/g, (character) => HTML_ENTITIES[character]);
}

export function MetaSerpWorkbench() {
  const [title, setTitle] = useState("How to Compress Image to 20KB Online — ContentVerse India");
  const [desc, setDesc] = useState("Reduce JPG, PNG or WebP images to 20KB or 50KB locally in your browser for SSC, UPSC and passport uploads.");
  const [url, setUrl] = useState("https://contentverse.co.in/tools/docverse/compress-image");
  const [hiUrl, setHiUrl] = useState("https://contentverse.co.in/hi/tools/docverse/compress-image");

  const escapedTitle = escapeHtml(title);
  const escapedDescription = escapeHtml(desc);
  const escapedUrl = escapeHtml(url);
  const tags = [
    `<title>${escapedTitle}</title>`,
    `<meta name="description" content="${escapedDescription}" />`,
    `<link rel="canonical" href="${escapedUrl}" />`,
    `<link rel="alternate" hreflang="en" href="${escapedUrl}" />`,
    `<link rel="alternate" hreflang="hi" href="${escapeHtml(hiUrl)}" />`,
    `<meta property="og:title" content="${escapedTitle}" />`,
    `<meta property="og:description" content="${escapedDescription}" />`,
    `<meta property="og:url" content="${escapedUrl}" />`,
  ].join("\n");

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <label className="block space-y-1 text-sm">
          <span>SEO Title ({title.length} chars)</span>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Meta Description ({desc.length} chars)</span>
          <textarea rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded-md border bg-background p-2.5 text-sm" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input placeholder="Canonical URL (EN)" value={url} onChange={(e) => setUrl(e.target.value)} />
          <Input placeholder="Alternate URL (HI)" value={hiUrl} onChange={(e) => setHiUrl(e.target.value)} />
        </div>
        <div className="rounded-xl border bg-white p-4 text-slate-900">
          <p className="text-xs text-slate-600">{url}</p>
          <p className="mt-0.5 text-lg font-medium text-blue-700">{title.slice(0, 65)}</p>
          <p className="mt-1 text-sm text-slate-700">{desc.slice(0, 160)}</p>
        </div>
        <pre className="overflow-x-auto rounded border bg-muted/40 p-3 text-xs">{tags}</pre>
      </CardContent>
    </Card>
  );
}

export function UtmSlugWorkbench() {
  const [baseUrl, setBaseUrl] = useState("https://contentverse.co.in/tools");
  const [source, setSource] = useState("whatsapp");
  const [medium, setMedium] = useState("social");
  const [campaign, setCampaign] = useState("exam-prep-2026");
  const [phrase, setPhrase] = useState("How to Compress Image to 20KB in India");

  const slug = phrase.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  const utmUrl = (() => {
    try {
      const u = new URL(baseUrl);
      if (source) u.searchParams.set("utm_source", source.toLowerCase().trim());
      if (medium) u.searchParams.set("utm_medium", medium.toLowerCase().trim());
      if (campaign) u.searchParams.set("utm_campaign", campaign.toLowerCase().trim());
      return u.toString();
    } catch {
      return "Enter a valid https:// URL";
    }
  })();

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input placeholder="Base URL" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
          <Input placeholder="utm_source (e.g. newsletter)" value={source} onChange={(e) => setSource(e.target.value)} />
          <Input placeholder="utm_medium (e.g. email)" value={medium} onChange={(e) => setMedium(e.target.value)} />
          <Input placeholder="utm_campaign" value={campaign} onChange={(e) => setCampaign(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded border bg-muted/30 p-3 text-xs">
          <code className="break-all flex-1">{utmUrl}</code>
          <Button type="button" size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(utmUrl)}>Copy URL</Button>
        </div>
        <div className="border-t pt-4 space-y-2">
          <label className="block text-sm font-medium">URL Slug Generator</label>
          <Input value={phrase} onChange={(e) => setPhrase(e.target.value)} />
          <code className="block rounded border bg-muted/30 p-2 text-xs">/{slug}</code>
        </div>
      </CardContent>
    </Card>
  );
}

export function RobotsSitemapWorkbench() {
  const [domain, setDomain] = useState("https://contentverse.co.in");
  const [disallow, setDisallow] = useState("/admin\n/dashboard\n/api");
  const [urls, setUrls] = useState("https://contentverse.co.in/tools\nhttps://contentverse.co.in/tools/docverse\nhttps://contentverse.co.in/tools/finance");

  const escapeXml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const robotsTxt = `User-agent: *\nAllow: /\n${disallow.split("\n").filter(Boolean).map((p) => `Disallow: ${p.trim()}`).join("\n")}\n\nSitemap: ${domain.replace(/\/+$/, "")}/sitemap.xml`;
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .split("\n")
    .map((u) => u.trim())
    .filter(Boolean)
    .map((u) => `  <url><loc>${escapeXml(u)}</loc></url>`)
    .join("\n")}\n</urlset>`;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card>
        <CardContent className="space-y-3 p-4">
          <h2 className="font-semibold">Robots.txt</h2>
          <Input value={domain} onChange={(e) => setDomain(e.target.value)} />
          <textarea rows={3} value={disallow} onChange={(e) => setDisallow(e.target.value)} className="w-full rounded border p-2 font-mono text-xs" />
          <pre className="overflow-x-auto rounded border bg-muted/40 p-2 text-xs">{robotsTxt}</pre>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-3 p-4">
          <h2 className="font-semibold">XML Sitemap</h2>
          <textarea rows={4} value={urls} onChange={(e) => setUrls(e.target.value)} className="w-full rounded border p-2 font-mono text-xs" />
          <pre className="max-h-56 overflow-auto rounded border bg-muted/40 p-2 text-xs">{sitemapXml}</pre>
        </CardContent>
      </Card>
    </div>
  );
}

export function SchemaBuilderWorkbench() {
  const [type, setType] = useState<"Article" | "Organization" | "BreadcrumbList">("Article");
  const [name, setName] = useState("ContentVerse India");
  const [url, setUrl] = useState("https://contentverse.co.in/guides");
  const [author, setAuthor] = useState("Editorial Desk");

  const payload =
    type === "Article"
      ? { "@context": "https://schema.org", "@type": "Article", headline: name, url, author: { "@type": "Person", name: author } }
      : type === "Organization"
        ? { "@context": "https://schema.org", "@type": "Organization", name, url }
        : {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://contentverse.co.in/" },
              { "@type": "ListItem", position: 2, name, item: url },
            ],
          };

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <GlassSelect value={type} onChange={(e) => setType(e.target.value as typeof type)} className="h-10 px-3 text-sm">
            <option value="Article">Article Schema</option>
            <option value="Organization">Organization Schema</option>
            <option value="BreadcrumbList">BreadcrumbList Schema</option>
          </GlassSelect>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Title / Org Name" />
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Canonical URL" />
        </div>
        {type === "Article" && <Input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author Name" />}
        <pre className="overflow-x-auto rounded border bg-muted/40 p-3 text-xs">{`<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`}</pre>
      </CardContent>
    </Card>
  );
}

export function ContentAuditWorkbench() {
  const [html, setHtml] = useState("<h1>Main Article Title</h1>\n<p>Write clear, original content for Indian readers with helpful examples.</p>\n<h2>Key Steps</h2>\n<img src=\"/demo.png\" alt=\"\" />\n<a href=\"/tools\">Tools</a>");

  const headings = Array.from(html.matchAll(/<(h[1-6])[^>]*>(.*?)<\/\1>/gi)).map((m) => `${m[1].toUpperCase()}: ${m[2].replace(/<[^>]+>/g, "")}`);
  const imgs = Array.from(html.matchAll(/<img\b[^>]*>/gi));
  const missingAlt = imgs.filter((m) => !/alt\s*=\s*["'][^"']+["']/i.test(m[0])).length;
  const links = Array.from(html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)).map((m) => m[1]);
  const plain = html.replace(/<[^>]+>/g, " ").trim();
  const words = plain.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const freq = new Map<string, number>();
  for (const w of words) if (w.length > 3) freq.set(w, (freq.get(w) ?? 0) + 1);
  const topWords = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <textarea rows={7} value={html} onChange={(e) => setHtml(e.target.value)} className="w-full rounded-md border bg-background p-3 font-mono text-xs" />
        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded border p-3"><p className="text-xs text-muted-foreground">Word Count</p><p className="font-bold">{words.length}</p></div>
          <div className="rounded border p-3"><p className="text-xs text-muted-foreground">Images Missing Alt</p><p className="font-bold">{missingAlt} / {imgs.length}</p></div>
          <div className="rounded border p-3"><p className="text-xs text-muted-foreground">Links Detected</p><p className="font-bold">{links.length}</p></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div className="rounded border p-3">
            <p className="font-semibold mb-1">Heading hierarchy ({headings.length})</p>
            <ul className="space-y-1">{headings.map((h, i) => <li key={i}>{h}</li>)}</ul>
          </div>
          <div className="rounded border p-3">
            <p className="font-semibold mb-1">Top Keywords (&gt;3 chars)</p>
            <ul className="space-y-1">{topWords.map(([w, c]) => <li key={w}>{w}: {c} ({words.length ? ((c / words.length) * 100).toFixed(1) : 0}%)</li>)}</ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
