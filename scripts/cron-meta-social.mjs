#!/usr/bin/env node
/**
 * Policy-paced Facebook + Instagram publisher for ContentVerse.
 * See docs/META_SOCIAL_CRON_RULE.md
 */
import fs from "node:fs";
import { execFile } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import { promisify } from "node:util";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const execFileAsync = promisify(execFile);

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const productionPackage = path.join(ROOT, "build/package.json");
const require = createRequire(fs.existsSync(productionPackage) ? productionPackage : import.meta.url);
const sharp = require("sharp");
const UPLOAD_DIR = path.join(ROOT, "data/uploads");
const APP_URL = "https://contentverse.co.in";
const GRAPH = "https://graph.facebook.com/v21.0";
const LOOKBACK_HOURS = 48;
const IG_API_DAILY_CAP = 100;
const POSTING_START_MINUTE = 5 * 60;
const CRON_CHECK_MINUTES = 5;
const NEWS_GAP_MINUTES = 60;
const MARKET_MOVER_COUNT = 5;
const DRY_RUN = process.argv.includes("--dry-run");
const JSON_OUTPUT = process.argv.includes("--json");
const PUBLISH_SLOT = (() => {
  const index = process.argv.indexOf("--publish-slot");
  return index >= 0 ? process.argv[index + 1] : null;
})();
const SCHEDULE_STATE_DIR = path.join(ROOT, "data/meta-social-schedule");
const SCHEDULE_SLOT_RE =
  /^(news:(?:[5-9]|1\d|2[0-3])|tool:[0-5]|headlines:(morning|evening)|briefing:(morning|evening)|market:(open|close)|cartoon:daily|gold:daily)$/;

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const raw of fs.readFileSync(file, "utf8").split(/\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const idx = line.indexOf("=");
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnv(path.join(ROOT, "build/.env"));
loadEnv(path.join(ROOT, ".env"));

const prisma = new PrismaClient();

function log(message, extra) {
  const line = extra
    ? `[meta-social] ${message} ${JSON.stringify(extra)}`
    : `[meta-social] ${message}`;
  console.log(line);
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function publicUrl(value) {
  if (!value || !String(value).trim()) return null;
  const pathOrUrl = String(value).trim();
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  return `${APP_URL}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

function isGenericCover(value) {
  const v = String(value || "").toLowerCase();
  return (
    !v ||
    v.includes("news-brand-cover") ||
    v.includes("og-default") ||
    v.endsWith(".svg")
  );
}

function looksLikeAiImage(value) {
  return /gemini-generated|chatgpt-image|ai-generated|dall-e|midjourney/i.test(
    String(value || "")
  );
}

function containsPrivateData(text) {
  return (
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text) ||
    /\b(?:\+91[\s-]?)?[6-9]\d{9}\b/.test(text)
  );
}

function isHoroscope(title) {
  return /horoscope|rashifal|kundli/i.test(title || "");
}

function isCommercialReel(caption) {
  const text = String(caption || "");
  if (/\bmlm\b/i.test(text)) return true;
  const urls = text.match(/https?:\/\/[^\s]+/gi) || [];
  return urls.some((url) => !/contentverse\.co\.in/i.test(url));
}

const BRAND_HASHTAGS = "#ContentVerse #ContentVerseIndia #ContentVerseNews #ContentVerseDaily";
const IG_CAPTION_LIMIT = 2200;
const FB_CAPTION_LIMIT = 15000;

function cleanSummary(title, excerpt, content) {
  const excerptText = stripHtml(excerpt).replace(/#+\s*summary/gi, " ").replace(/\s+/g, " ").trim();
  const contentText = stripHtml(content).replace(/#+\s*summary/gi, " ").replace(/\s+/g, " ").trim();
  let summary = excerptText.length >= 80 ? excerptText : (contentText || excerptText);
  if (title && summary.toLowerCase().startsWith(String(title).toLowerCase())) {
    summary = summary.slice(String(title).length).trim();
  }
  if (summary.length > 280) {
    summary = summary.slice(0, 277).replace(/\s+\S*$/, "") + "...";
  }
  return summary;
}

function stripUrls(text) {
  return String(text || "")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function markdownToParagraphs(raw, stripLinkUrls = false) {
  let text = String(raw || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ");
  text = text.split(/\n(?=#{1,6}\s*(?:Sources|Related tools)\b)/i)[0];
  text = text
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+(.+)$/gm, "\n\n$1\n\n")
    .replace(/[*_`>]/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/([.!?]"?)([A-Z])/g, "$1 $2")
    .replace(/([a-z]) (That|This|These|Those) /g, "$1.\n\n$2 ")
    .replace(/\n[-*]\s+/g, "\n\n");
  if (stripLinkUrls) text = text.replace(/https?:\/\/\S+/gi, " ");
  return text
    .split(/\n\s*\n/)
    .map((part) => part.replace(/[ \t]+/g, " ").replace(/\n+/g, " ").trim())
    .filter((part) => part && part.toLowerCase() !== "summary" && !/^source date:/i.test(part));
}

function fitParagraphs(paragraphs, maxChars) {
  const kept = [];
  let used = 0;
  for (const paragraph of paragraphs) {
    const extra = kept.length ? 2 : 0;
    if (used + extra + paragraph.length <= maxChars) {
      kept.push(paragraph);
      used += extra + paragraph.length;
      continue;
    }
    const remain = maxChars - used - extra;
    if (remain >= 80) {
      const cut = paragraph.slice(0, remain - 3).replace(/\s+\S*$/, "").trim();
      if (cut.length >= 40) kept.push(`${cut}...`);
    }
    break;
  }
  return kept.join("\n\n");
}

function articleParagraphs(title, excerpt, content, stripLinkUrls) {
  const source = String(content || "").trim() || String(excerpt || "");
  const titleKey = String(title || "").trim().toLowerCase();
  return markdownToParagraphs(source, stripLinkUrls).filter(
    (part) => part.toLowerCase() !== titleKey
  );
}

function buildCaption({ title, excerpt, content, footer, limit, stripLinkUrls }) {
  const head = String(title || "").trim();
  const reserved = (head ? head.length + 2 : 0) + footer.length + 2;
  const body = fitParagraphs(
    articleParagraphs(title, excerpt, content, stripLinkUrls),
    Math.max(120, limit - reserved)
  );
  const caption = [head, body, footer].filter(Boolean).join("\n\n");
  return caption.length <= limit ? caption : caption.slice(0, limit);
}

function titleKey(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .slice(0, 48);
}

async function graph(pathname, params, method = "GET") {
  const url = new URL(`${GRAPH}${pathname}`);
  let res;
  if (method === "GET") {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
    res = await fetch(url, { cache: "no-store" });
  } else {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(params),
      cache: "no-store",
    });
  }
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error?.message || `Meta Graph API error (${res.status})`);
  }
  return data;
}

async function waitForContainer(containerId, token, attempts) {
  for (let i = 0; i < attempts; i += 1) {
    const status = await graph(`/${containerId}`, {
      access_token: token,
      fields: "status_code,status",
    });
    if (status.status_code === "FINISHED" || status.status_code === "PUBLISHED") {
      return;
    }
    if (status.status_code === "ERROR" || status.status_code === "EXPIRED") {
      throw new Error(status.status || "Instagram media processing failed");
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error("Instagram media is still processing");
}

async function downloadBuffer(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Image download failed (${res.status})`);
  return Buffer.from(await res.arrayBuffer());
}

function buildNewsOverlaySvg(width, height, module, overlay) {
  const badge = moduleBadge(module, Math.round(width * 0.96), Math.round(width * 0.04), width);
  const rawHeadline = String(overlay?.headline || "").trim();
  if (!rawHeadline) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${badge}</svg>`;
  }
  const font = "Noto Sans, Noto Sans Devanagari, DejaVu Sans, sans-serif";
  const kicker = String(overlay?.kicker || module?.label || "INDIA NEWS").toUpperCase();
  const padX = Math.round(width * 0.055);
  const titleSize = Math.max(28, Math.round(width * 0.044));
  const lineHeight = Math.round(titleSize * 1.18);
  const charsPerLine = Math.max(22, Math.min(36, Math.floor((width - padX * 2) / (titleSize * 0.56))));
  const lines = wrapLines(rawHeadline, charsPerLine, 3);
  const footerSize = Math.max(16, Math.round(width * 0.02));
  const kickerSize = Math.max(15, Math.round(width * 0.019));
  const bottomPad = Math.round(height * 0.045);
  const blockH = lines.length * lineHeight + kickerSize + footerSize + Math.round(width * 0.08);
  const scrimTop = Math.max(0, height - Math.max(Math.round(height * 0.44), blockH + bottomPad * 1.5));
  const firstLineY = height - bottomPad - footerSize - Math.round(titleSize * 0.55) - (lines.length - 1) * lineHeight;
  const kickerY = firstLineY - Math.round(titleSize * 1.05);
  const kickerW = Math.min(width - padX * 2, Math.max(140, Math.round(kicker.length * kickerSize * 0.72 + 34)));
  const footerY = height - bottomPad;
  const accent = "#f59e0b";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="newsScrim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#070b14" stop-opacity="0"/>
        <stop offset="35%" stop-color="#070b14" stop-opacity="0.58"/>
        <stop offset="100%" stop-color="#070b14" stop-opacity="0.94"/>
      </linearGradient>
    </defs>
    <rect x="0" y="${scrimTop}" width="${width}" height="${height - scrimTop}" fill="url(#newsScrim)"/>
    ${badge}
    <rect x="${padX}" y="${kickerY - kickerSize - 6}" width="${kickerW}" height="${kickerSize + 14}" rx="8" fill="${accent}"/>
    <text x="${padX + 14}" y="${kickerY - 2}" fill="#111827" font-family="${font}" font-size="${kickerSize}" font-weight="800">${xmlEscape(kicker)}</text>
    ${lines.map((line, i) => `<text x="${padX}" y="${firstLineY + i * lineHeight}" fill="#ffffff" font-family="${font}" font-size="${titleSize}" font-weight="800">${xmlEscape(line)}</text>`).join("")}
    <rect x="${padX}" y="${footerY - footerSize - 10}" width="${Math.round(width * 0.12)}" height="3" rx="1.5" fill="${accent}"/>
    <text x="${padX}" y="${footerY}" fill="#cbd5e1" font-family="${font}" font-size="${footerSize}" font-weight="700">CONTENTVERSE.CO.IN  ·  SWIPE / READ FULL STORY</text>
  </svg>`;
}

async function generateMotionReelMp4(preparedUrl, key) {
  try {
    const jpegName = path.basename(new URL(preparedUrl).pathname);
    const inputJpeg = path.join(UPLOAD_DIR, jpegName);
    if (!fs.existsSync(inputJpeg)) return null;
    const safeKey = String(key).replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 80);
    const mp4Name = `meta-reel-${safeKey}.mp4`;
    const dest = path.join(UPLOAD_DIR, mp4Name);
    const existing = await fs.promises.stat(dest).catch(() => null);
    if (existing?.isFile() && existing.size > 10000) {
      return { url: `${APP_URL}/uploads/${mp4Name}`, filePath: dest };
    }
    const tmp = path.join(UPLOAD_DIR, `.${mp4Name}.${randomUUID()}.tmp.mp4`);
    const ffmpegBin = fs.existsSync("/usr/local/bin/ffmpeg") ? "/usr/local/bin/ffmpeg" : "ffmpeg";
    await execFileAsync(
      ffmpegBin,
      [
        "-y",
        "-loop", "1",
        "-i", inputJpeg,
        "-f", "lavfi",
        "-i", "sine=frequency=220:sample_rate=44100:duration=8",
        "-filter_complex",
        "[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:#070b14,zoompan=z='min(zoom+0.0007,1.08)':d=200:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=25[v];[1:a]volume=0.035,afade=t=in:ss=0:d=0.6,afade=t=out:st=7.2:d=0.8[a]",
        "-map", "[v]",
        "-map", "[a]",
        "-t", "8",
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "24",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        tmp,
      ],
      { timeout: 60000 }
    );
    await fs.promises.rename(tmp, dest);
    return { url: `${APP_URL}/uploads/${mp4Name}`, filePath: dest };
  } catch (err) {
    log("motion reel fallback to image", { key, error: err instanceof Error ? err.message : String(err) });
    return null;
  }
}

async function prepareJpeg(imageUrl, key, module, overlay = null) {
  const input = await downloadBuffer(imageUrl);
  const image = sharp(input, { failOn: "none" }).rotate();
  const meta = await image.metadata();
  if (!meta.width || !meta.height) throw new Error("Image dimensions missing");

  let pipeline = image.resize({
    width: 1440,
    height: 1440,
    fit: "inside",
    withoutEnlargement: true,
  });

  const resized = await pipeline.toBuffer({ resolveWithObject: true });
  let width = resized.info.width;
  let height = resized.info.height;
  const ratio = width / height;
  let output = sharp(resized.data);

  if (ratio < 0.8 || ratio > 1.91) {
    const targetRatio = ratio < 0.8 ? 0.8 : 1.91;
    const canvasWidth = 1080;
    const canvasHeight = Math.ceil(canvasWidth / targetRatio);
    output = sharp(resized.data).resize({
      width: canvasWidth,
      height: canvasHeight,
      fit: "contain",
      background: { r: 17, g: 24, b: 39 },
    });
    width = canvasWidth;
    height = canvasHeight;
  }

  const badge = buildNewsOverlaySvg(width, height, module, overlay);
  const digest = createHash("sha256").update(input).update(badge).digest("hex").slice(0, 20);
  const filename = `meta-social-${key}-${digest}.jpg`;
  const dest = path.join(UPLOAD_DIR, filename);
  const existing = await fs.promises.stat(dest).catch(error => {
    if (error.code !== "ENOENT") throw error;
    return null;
  });
  if (existing?.isFile() && existing.size > 0 && existing.size <= MAX_CARD_BYTES) {
    return { url: `${APP_URL}/uploads/${filename}`, width, height, bytes: existing.size };
  }
  const temporary = path.join(UPLOAD_DIR, `.${filename}.${randomUUID()}.tmp`);
  try {
    const image = await output.composite([{ input: Buffer.from(badge), top: 0, left: 0 }])
      .jpeg({ quality: 86, mozjpeg: true }).toFile(temporary);
    if (image.size > MAX_CARD_BYTES) throw new Error("Prepared JPEG is larger than 8 MB");
    await fs.promises.rename(temporary, dest);
    return { url: `${APP_URL}/uploads/${filename}`, width, height, bytes: image.size };
  } finally {
    await fs.promises.rm(temporary, { force: true });
  }
}

async function alreadySucceeded(contentId, platform) {
  const row = await prisma.metaPublishLog.findFirst({
    where: { contentId, platform, status: "SUCCESS" },
    select: { id: true },
  });
  return Boolean(row);
}

async function writeLog(entry) {
  await prisma.metaPublishLog.create({ data: entry });
}

function emitScheduleResult(payload) {
  if (JSON_OUTPUT) console.log(`META_SCHEDULE_RESULT ${JSON.stringify(payload)}`);
}

async function readScheduleState(dateKey) {
  try {
    return JSON.parse(await fs.promises.readFile(path.join(SCHEDULE_STATE_DIR, `${dateKey}.json`), "utf8"));
  } catch {
    return {};
  }
}

async function recordScheduleRun(error) {
  if (DRY_RUN) return;
  const dateKey = istParts().dateKey;
  await fs.promises.mkdir(SCHEDULE_STATE_DIR, { recursive: true });
  const file = path.join(SCHEDULE_STATE_DIR, `${dateKey}.json`);
  const current = await readScheduleState(dateKey);
  current._run = {
    error: error || null,
    updatedAt: new Date().toISOString(),
  };
  await fs.promises.writeFile(file, `${JSON.stringify(current, null, 2)}\n`);
}

async function recordScheduleResult(slotId, payload) {
  if (!slotId || DRY_RUN) return;
  const dateKey = istParts().dateKey;
  await fs.promises.mkdir(SCHEDULE_STATE_DIR, { recursive: true });
  const file = path.join(SCHEDULE_STATE_DIR, `${dateKey}.json`);
  const current = await readScheduleState(dateKey);
  const previous = current[slotId] && typeof current[slotId] === "object" ? current[slotId] : {};
  current[slotId] = {
    ...previous,
    ...payload,
    facebook: payload.facebook ?? previous.facebook,
    instagram: payload.instagram ?? previous.instagram,
    updatedAt: new Date().toISOString(),
  };
  await fs.promises.writeFile(file, `${JSON.stringify(current, null, 2)}\n`);
}

function slotKeyForCandidate(candidate, now) {
  if (candidate?.type === "blog") return `news:${now.hour}`;
  const id = String(candidate?.id || "");
  if (id.startsWith("briefing-evening:")) return "briefing:evening";
  if (id.startsWith("briefing:")) return "briefing:morning";
  if (id.startsWith("market-open:")) return "market:open";
  if (id.startsWith("market-close:")) return "market:close";
  if (id.startsWith("headlines:")) return `headlines:${id.split(":").at(-1)}`;
  if (id.startsWith("spotlight:")) return `tool:${id.split(":")[2]}`;
  return null;
}

function platformResult(done, results, platform) {
  if (done) return "SUCCESS";
  const row = results.find((item) => item.platform === platform);
  if (!row) return undefined;
  return row.success ? "SUCCESS" : "FAILED";
}

async function countsSince(hours = 24) {
  const since = new Date(Date.now() - hours * 3600000);
  const rows = await prisma.metaPublishLog.findMany({
    where: {
      status: "SUCCESS",
      createdAt: { gte: since },
      publishedBy: "cron-meta-social",
    },
    select: { platform: true, contentType: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return {
    facebook: rows.filter((row) => row.platform === "FACEBOOK").length,
    instagram: rows.filter((row) => row.platform === "INSTAGRAM").length,
    lastNewsAt: rows.find(row => row.contentType === "BLOG")?.createdAt ?? null,
    lastFacebookAt: rows.find(row => row.platform === "FACEBOOK" && row.contentType === "BLOG")?.createdAt ?? null,
    lastInstagramAt: rows.find(row => row.platform === "INSTAGRAM" && row.contentType === "BLOG")?.createdAt ?? null,
  };
}

async function horoscopePostedToday() {
  const since = new Date(Date.now() - 24 * 3600000);
  const logs = await prisma.metaPublishLog.findMany({
    where: {
      status: "SUCCESS",
      contentType: "BLOG",
      createdAt: { gte: since },
    },
    select: { contentId: true },
  });
  if (!logs.length) return false;
  const blogs = await prisma.blog.findMany({
    where: { id: { in: logs.map((row) => row.contentId) } },
    select: { title: true },
  });
  return blogs.some((blog) => isHoroscope(blog.title));
}

async function recentTitleKeys() {
  const since = new Date(Date.now() - 24 * 3600000);
  const logs = await prisma.metaPublishLog.findMany({
    where: { status: "SUCCESS", createdAt: { gte: since } },
    select: { contentId: true, contentType: true },
  });
  const blogIds = logs
    .filter((row) => row.contentType === "BLOG")
    .map((row) => row.contentId);
  if (!blogIds.length) return new Set();
  const blogs = await prisma.blog.findMany({
    where: { id: { in: blogIds } },
    select: { title: true },
  });
  return new Set(blogs.map((blog) => titleKey(blog.title)));
}

function blogSkipReason(blog, usedTitles, horoscopeUsed) {
  if (blog.isPaid || blog.isPremium) return "paid-or-premium";
  if (!blog.title || blog.title.trim().length < 20) return "title-too-short";
  const summary = cleanSummary(blog.title, blog.excerpt, blog.content);
  if (summary.length < 80) return "summary-too-short";
  if (containsPrivateData(`${blog.title} ${summary}`)) return "private-data";
  if (usedTitles.has(titleKey(blog.title))) return "duplicate-title";
  if (isBriefingHoroscope(blog.title) && !isHoroscope(blog.title)) return "non-editorial-forecast";
  if (isHoroscope(blog.title) && horoscopeUsed) return "horoscope-daily-cap";
  return null;
}

function reelSkipReason(reel) {
  if (!reel.caption || reel.caption.trim().length < 12) return "caption-too-short";
  if (isCommercialReel(reel.caption)) return "third-party-commercial";
  if (containsPrivateData(reel.caption)) return "private-data";
  const image = reel.thumbnailUrl || (reel.mediaType === "IMAGE" ? reel.mediaUrl : null);
  if (!image) return "missing-image";
  if (reel.mediaType === "VIDEO" && !reel.mediaUrl) return "missing-video";
  return null;
}

const CRICKET_DAILY_CAP = 2;
const ESPN_CRICKET_URL =
  "https://site.api.espn.com/apis/personalized/v2/scoreboard/header?sport=cricket";

function xmlEscape(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapLines(text, maxChars, maxLines) {
  const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = next;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;: ]+$/, "")}…`;
  }
  return lines;
}

function istParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || "";
  return {
    dateKey: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: get("weekday"),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    label: new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date),
  };
}

function istClock(date) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function isWeekdayIst(parts) {
  return !["Sat", "Sun"].includes(parts.weekday);
}

function minutesNow(parts) {
  return parts.hour * 60 + parts.minute;
}

function money(value) {
  return Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function signedPct(value) {
  const num = Number(value || 0);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(2)}%`;
}

function shortSymbol(symbol) {
  return String(symbol || "").replace(/\.NS$/i, "").replace(/^\^/, "");
}

const SOCIAL_MODULES = {
  news: "NewsVerse",
  market: "MoneyVerse",
  sports: "Sports",
  schemes: "YojanaVerse",
  jobs: "JobVerse",
  reels: "Reels",
};

function editorialModule(categorySlug) {
  return {
    sports: SOCIAL_MODULES.sports,
    finance: SOCIAL_MODULES.market,
    careers: SOCIAL_MODULES.jobs,
    entertainment: "CineVerse",
    technology: SOCIAL_MODULES.news,
  }[categorySlug] ?? SOCIAL_MODULES.news;
}

function moduleBadge(label, right, top, imageWidth = 1080, accent = "#9bd9ff") {
  const fontSize = Math.max(1, Math.round(imageWidth * 23 / 1080));
  const height = Math.round(fontSize * 1.83);
  const inset = Math.round(fontSize * 0.75);
  const width = Math.ceil(label.length * fontSize * 0.69 + inset * 2);
  const x = right - width;
  return `<g aria-label="${xmlEscape(label)}">
    <rect x="${x}" y="${top}" width="${width}" height="${height}" rx="${Math.round(fontSize * 0.55)}"
      fill="#101b30" stroke="${accent}" stroke-width="1.5"/>
    <text x="${right - width / 2}" y="${top + Math.round(height * 0.69)}" text-anchor="middle"
      fill="${accent}" font-family="Noto Sans, DejaVu Sans, sans-serif" font-weight="700" font-size="${fontSize}">${xmlEscape(label)}</text>
  </g>`;
}

function cardShell(kicker, title, bodySvg, accent = "#7dd3fc", { toolLayout = false, serifTitle = false, module } = {}) {
  if (!module) throw new Error(`Missing social module for ${title}`);
  const titleLines = toolLayout ? wrapLines(title, 31, 3) : [title];
  const titleSize = toolLayout ? 48 : serifTitle ? (title.length > 25 ? 62 : 72) : (title.length > 23 ? 55 : 65);
  const titleFont = toolLayout
    ? "Noto Sans Devanagari, Noto Sans, DejaVu Sans, sans-serif"
    : serifTitle ? "Noto Serif, DejaVu Serif, Georgia, serif" : "Noto Sans, DejaVu Sans, sans-serif";
  const titleMarkup = titleLines.map((line, index) =>
    `<text x="70" y="${223 + (toolLayout ? index * 58 : 10)}" fill="#ffffff" font-family="${titleFont}" font-size="${titleSize}" font-weight="700">${xmlEscape(line)}</text>`
  ).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="#1a2540"/><stop offset=".52" stop-color="#0c1527"/><stop offset="1" stop-color="#080e1a"/>
    </linearGradient>
    <radialGradient id="accent-light">
      <stop stop-color="${accent}" stop-opacity=".24"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1080" height="1350" fill="url(#background)"/>
  <ellipse cx="902" cy="152" rx="430" ry="300" fill="url(#accent-light)"/>
  <rect x="30" y="30" width="1020" height="1290" rx="40" fill="none" stroke="#94a3b8" stroke-opacity=".35"/>
  <path d="M72 95h28l12-30 12 49 13-19h26" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="188" y="103" fill="#f8fafc" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="29" font-weight="700" letter-spacing="1.8">CONTENTVERSE</text>
  ${moduleBadge(module, 1008, 70, 1080, accent)}
  <text x="72" y="160" fill="${accent}" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="24" font-weight="700">${xmlEscape(kicker)}</text>
  ${titleMarkup}
  <path d="M72 ${toolLayout ? 370 : 264}H1008" stroke="#94a3b8" stroke-opacity=".30"/>
  ${bodySvg}
  <path d="M72 1231H1008" stroke="#94a3b8" stroke-opacity=".30"/>
  <text x="72" y="1280" fill="#e2e8f0" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="25" font-weight="600">contentverse.co.in</text>
  <path d="M969 1280l27-27m-20 0h20v20" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

const BRIEF_TARGET = 10;
const BRIEF_MINIMUM = 8;

function briefSnippet(value, limit) {
  const text = cleanTrendText(value);
  if (text.length <= limit) return text;
  const withinLimit = text.slice(0, limit - 1);
  return `${withinLimit.replace(/\s+\S*$/, "").replace(/[,.!?;:\s]+$/, "")}…`;
}

function briefingSvg(items, dateLabel, phase = "morning", title = briefingTitle(phase)) {
  const list = items.slice(0, BRIEF_TARGET);
  const accents = { Sports: "#38bdf8", Finance: "#34d399", Jobs: "#c084fc", India: "#fbbf24" };
  const accent = phase === "evening" ? "#c084fc" : "#38bdf8";
  const font = "Noto Sans, Noto Sans Devanagari, DejaVu Sans, sans-serif";
  const topStrip = `
    <rect x="72" y="250" width="936" height="46" rx="14" fill="#132038" stroke="${accent}" stroke-opacity=".35"/>
    <circle cx="98" cy="273" r="6" fill="${accent}"/>
    <text x="116" y="280" fill="#e2e8f0" font-family="${font}" font-size="18" font-weight="800">${xmlEscape(`${list.length} TOP STORIES  ·  INDIA, FINANCE, SPORTS & JOBS  ·  IST EDITION`)}</text>`;
  const top0 = 310;
  const bottom = 1170;
  const gap = 12;
  const rowH = Math.floor((bottom - top0 - gap * Math.max(list.length - 1, 0)) / Math.max(list.length, 1));
  const rows = list.map((item, index) => {
    const top = top0 + index * (rowH + gap);
    const color = accents[item.hub] ?? "#fbbf24";
    const numLabel = String(index + 1).padStart(2, "0");
    const hubLabel = wrapLines(String(item.hub || "INDIA NEWS").toUpperCase(), 24, 1)[0];
    const headline = wrapLines(item.title, 52, 2);
    const description = item.excerpt || item.summary || "";
    const detailLines = description && titleKey(description) !== titleKey(item.title)
      ? wrapLines(description, 64, headline.length === 2 ? 1 : 2)
      : [];
    const textX = 148;
    const headlineY = top + 52;
    const detailY = headlineY + headline.length * 29 + 4;
    return `
      <rect x="72" y="${top}" width="936" height="${rowH}" rx="20" fill="#111c30" stroke="${color}" stroke-opacity=".28"/>
      <rect x="90" y="${top + 16}" width="42" height="36" rx="10" fill="${color}" fill-opacity=".18" stroke="${color}" stroke-opacity=".5"/>
      <text x="111" y="${top + 41}" text-anchor="middle" fill="${color}" font-family="${font}" font-size="19" font-weight="800">${numLabel}</text>
      <rect x="${textX}" y="${top + 12}" width="${Math.min(260, Math.max(96, hubLabel.length * 11 + 26))}" height="24" rx="8" fill="${color}" fill-opacity=".16"/>
      <text x="${textX + 12}" y="${top + 29}" fill="${color}" font-family="${font}" font-size="14" font-weight="800">${xmlEscape(hubLabel)}</text>
      ${headline.map((line, lineIndex) => `<text x="${textX}" y="${headlineY + lineIndex * 29}" fill="#f8fafc" font-family="${font}" font-size="25" font-weight="800">${xmlEscape(line)}</text>`).join("")}
      ${detailLines.map((line, lineIndex) => `<text x="${textX}" y="${detailY + lineIndex * 22}" fill="#cbd5e1" font-family="${font}" font-size="18" font-weight="500">${xmlEscape(line)}</text>`).join("")}`;
  }).join("");
  const footerCta = `
    <rect x="72" y="1186" width="936" height="54" rx="16" fill="${accent}"/>
    <text x="540" y="1220" text-anchor="middle" fill="#0b1220" font-family="${font}" font-size="21" font-weight="800">READ FULL BREAKDOWN &amp; LIVE UPDATES AT CONTENTVERSE.CO.IN</text>`;
  return cardShell(dateLabel, title, `${topStrip}${rows}${footerCta}`, phase === "evening" ? "#d5baff" : "#9bd9ff", { module: SOCIAL_MODULES.news });
}

function trendingSvg(story, dateLabel) {
  const accent = "#f8be79";
  const font = "Noto Sans, Noto Sans Devanagari, DejaVu Sans, sans-serif";
  const lines = (value, width, count, y, size, leading, color, weight = "600") =>
    wrapLines(value, width, count).map((line, index) =>
      `<text x="116" y="${y + index * leading}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${color}">${xmlEscape(line)}</text>`
    ).join("");
  const title = story.title.replace(/^\p{Ll}/u, letter => letter.toUpperCase());
  const keywordRows = story.keywords.map((keyword, index) => {
    const y = 857 + index * 72;
    return `<rect x="116" y="${y}" width="820" height="55" rx="16" fill="${accent}" fill-opacity=".085" stroke="${accent}" stroke-opacity=".35"/>
      <circle cx="145" cy="${y + 27}" r="5" fill="${accent}"/>
      <text x="166" y="${y + 37}" font-family="${font}" font-size="26" font-weight="700" fill="#fff5e7">${xmlEscape(keyword)}</text>`;
  }).join("");
  return cardShell(dateLabel, "Trending in India", `
    <rect x="72" y="300" width="936" height="452" rx="32" fill="#141e31" stroke="#f8be79" stroke-opacity=".32"/>
    ${lines(title, 30, 3, 378, 51, 55, "#ffffff", "800")}
    ${lines("WHY IT’S TRENDING", 40, 1, 537, 22, 32, accent, "800")}
    ${lines(story.reason, 50, 5, 585, 30, 34, "#e7effb")}
    <text x="116" y="814" font-family="${font}" font-size="22" font-weight="800" fill="${accent}">SEARCH KEYWORDS</text>
    ${keywordRows}
    <text x="116" y="1107" font-family="${font}" font-size="23" fill="#d6e1ef">${xmlEscape(story.source)}</text>
    <rect x="72" y="1134" width="936" height="62" rx="17" fill="${accent}"/>
    <text x="110" y="1173" font-family="${font}" font-size="24" font-weight="800" fill="#17151d">READ THE CONTEXT ON CONTENTVERSE</text>
    <path d="M944 1174l18-18m-14 0h14v14" fill="none" stroke="#17151d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  `, accent, { module: SOCIAL_MODULES.news });
}

function indexPanel(quote, label, x) {
  const color = quote.changePercent >= 0 ? "#86efac" : "#fca5a5";
  return `<rect x="${x}" y="334" width="450" height="254" rx="32" fill="#17253b" stroke="#a7bedb" stroke-opacity=".32"/>
    <text x="${x + 34}" y="392" fill="#d3e1f4" font-family="sans-serif" font-size="25" font-weight="700" letter-spacing="1.3">${label}</text>
    <text x="${x + 32}" y="473" fill="#fff" font-family="sans-serif" font-size="54" font-weight="700">${xmlEscape(money(quote.price))}</text>
    <rect x="${x + 34}" y="507" width="184" height="49" rx="15" fill="${color}" fill-opacity=".13"/>
    <text x="${x + 56}" y="540" fill="${color}" font-family="sans-serif" font-size="28" font-weight="700">${xmlEscape(signedPct(quote.changePercent))}</text>`;
}

function moverPanel(quotes, label, x, color) {
  const entries = quotes.slice(0, MARKET_MOVER_COUNT);
  const rows = entries.map((quote, index) => {
    const y = 738 + index * 53;
    return `<path d="M${x + 28} ${y - 26}h394" stroke="#a7bedb" stroke-opacity=".21"/>
      <text x="${x + 32}" y="${y + 4}" fill="#e5eefb" font-family="sans-serif" font-size="27" font-weight="600">${xmlEscape(shortSymbol(quote.symbol))}</text>
      <text x="${x + 418}" y="${y + 4}" text-anchor="end" fill="${color}" font-family="sans-serif" font-size="27" font-weight="700">${xmlEscape(signedPct(quote.changePercent))}</text>`;
  }).join("");
  return `<rect x="${x}" y="637" width="450" height="343" rx="30" fill="#17253b" stroke="#a7bedb" stroke-opacity=".26"/>
    <text x="${x + 32}" y="695" fill="${color}" font-family="sans-serif" font-size="23" font-weight="700" letter-spacing="1">${label}</text>
    ${rows || `<text x="${x + 32}" y="764" fill="#cbd5e1" font-family="sans-serif" font-size="24">Unavailable</text>`}`;
}

function marketSvg(phase, hub, dateLabel) {
  const quoteLabel = hub.quotedAt ? `${dateLabel} · Movers as of ${istClock(hub.quotedAt)} IST` : dateLabel;
  const title = phase === "open" ? "Market Open" : "Market Close";
  const body = `
    <text x="72" y="308" fill="#c7d7ee" font-family="sans-serif" font-size="26">${xmlEscape(quoteLabel)}</text>
    ${indexPanel(hub.nifty, "NIFTY 50", 72)}
    ${indexPanel(hub.sensex, "SENSEX", 558)}
    ${moverPanel(hub.topGainers || [], "TOP 5 GAINERS", 72, "#86efac")}
    ${moverPanel(hub.topLosers || [], "TOP 5 LOSERS", 558, "#fca5a5")}
    <rect x="72" y="1031" width="936" height="111" rx="24" fill="#a6c9ff" fill-opacity=".1" stroke="#a6c9ff" stroke-opacity=".52"/>
    <text x="108" y="1078" fill="#c8ddff" font-family="sans-serif" font-size="25" font-weight="700">EXPLORE THE MARKET DASHBOARD</text>
    <text x="108" y="1110" fill="#e1ecff" font-family="sans-serif" font-size="23">/finance</text>
    <text x="72" y="1198" fill="#bacbe2" font-family="sans-serif" font-size="23">Public market snapshot. Not investment advice.</text>`;
  return cardShell("Market snapshot", title, body, "#a6c9ff", { module: SOCIAL_MODULES.market });
}

function cricketTeam(name, x) {
  const lines = wrapLines(name, 15, 3);
  return lines.map((line, i) => `<text x="${x}" y="${540 - (lines.length - 1) * 24 + i * 51}" text-anchor="middle"
    fill="#fff" font-family="sans-serif" font-size="42" font-weight="700">${xmlEscape(line)}</text>`).join("");
}

function cricketSvg(match, dateLabel) {
  const series = wrapLines(match.series, 48, 2);
  const venue = wrapLines(match.venue || "Venue to be confirmed", 30, 2);
  const body = `
    <text x="72" y="308" fill="#e1d4bd" font-family="sans-serif" font-size="26">${xmlEscape(dateLabel)}</text>
    <rect x="72" y="337" width="936" height="470" rx="32" fill="#18283a" stroke="#f6c989" stroke-opacity=".45"/>
    <path d="M102 606h876M102 619h876" stroke="#f6c989" stroke-opacity=".15"/>
    <rect x="397" y="374" width="286" height="54" rx="19" fill="#f6c989" fill-opacity=".18"/>
    <text x="540" y="410" text-anchor="middle" fill="#ffdbab" font-family="sans-serif" font-size="26" font-weight="700">${xmlEscape(match.statusLabel)}</text>
    ${cricketTeam(match.team1, 295)}
    <circle cx="540" cy="534" r="43" fill="#0f1b2e" stroke="#f6c989" stroke-opacity=".7"/>
    <text x="540" y="544" text-anchor="middle" fill="#ffdbab" font-family="sans-serif" font-size="24" font-weight="700">VS</text>
    ${cricketTeam(match.team2, 785)}
    <text x="540" y="675" text-anchor="middle" fill="#f6c989" font-family="sans-serif" font-size="22" font-weight="700" letter-spacing="1.2">SERIES</text>
    ${series.map((line, i) => `<text x="540" y="${722 + i * 35}" text-anchor="middle" fill="#f5f8fb" font-family="sans-serif" font-size="28" font-weight="600">${xmlEscape(line)}</text>`).join("")}
    <rect x="72" y="846" width="450" height="185" rx="28" fill="#17253b" stroke="#f6c989" stroke-opacity=".27"/>
    <rect x="558" y="846" width="450" height="185" rx="28" fill="#17253b" stroke="#f6c989" stroke-opacity=".27"/>
    <text x="104" y="899" fill="#f6c989" font-family="sans-serif" font-size="22" font-weight="700">SCHEDULED START</text>
    <text x="104" y="974" fill="#fff" font-family="sans-serif" font-size="39" font-weight="700">${xmlEscape(match.whenLabel)}</text>
    <text x="590" y="899" fill="#f6c989" font-family="sans-serif" font-size="22" font-weight="700">VENUE</text>
    ${venue.map((line, i) => `<text x="590" y="${950 + i * 34}" fill="#fff" font-family="sans-serif" font-size="27" font-weight="600">${xmlEscape(line)}</text>`).join("")}
    <rect x="72" y="1072" width="936" height="106" rx="24" fill="#f6c989"/>
    <text x="108" y="1118" fill="#111827" font-family="sans-serif" font-size="26" font-weight="700">FOLLOW CRICKET ON CONTENTVERSE</text>
    <text x="108" y="1152" fill="#253247" font-family="sans-serif" font-size="24">/sports</text>`;
  return cardShell("Cricket", "Match Preview", body, "#f6c989", { module: SOCIAL_MODULES.sports });
}

const MAX_CARD_BYTES = 8 * 1024 * 1024;
const CARD_JPEG_OPTIONS = { quality: 88, mozjpeg: true };

function toolCardKey(svg) {
  const digest = createHash("sha256").update(JSON.stringify(CARD_JPEG_OPTIONS)).update(svg).digest("hex");
  return `tool-${digest.slice(0, 24)}`;
}

async function renderCardJpeg(svg, key, { reuse = false, verify = false } = {}) {
  const filename = `meta-social-${key}.jpg`;
  const dest = path.join(UPLOAD_DIR, filename);
  const url = `${APP_URL}/uploads/${filename}`;
  if (reuse) {
    const stat = await fs.promises.stat(dest).catch(error => {
      if (error.code !== "ENOENT") throw error;
      return null;
    });
    if (stat?.isFile() && stat.size > 0 && stat.size <= MAX_CARD_BYTES) {
      const meta = verify ? await sharp(dest).metadata().catch(() => null) : null;
      if (!verify || (meta?.format === "jpeg" && meta.width === 1080 && meta.height === 1350)) {
        return { url, bytes: stat.size, path: dest, reused: true };
      }
    }
  }

  const temporary = path.join(UPLOAD_DIR, `.${filename}.${randomUUID()}.tmp`);
  try {
    const image = await sharp(Buffer.from(svg)).jpeg(CARD_JPEG_OPTIONS).toFile(temporary);
    if (image.size > MAX_CARD_BYTES || image.width !== 1080 || image.height !== 1350) {
      throw new Error(`Invalid social JPEG: ${filename}`);
    }
    await fs.promises.rename(temporary, dest);
    return { url, bytes: image.size, path: dest, reused: false };
  } finally {
    await fs.promises.rm(temporary, { force: true });
  }
}

function cardCaptions({ title, paragraphs, facebookUrl, instagramLead }) {
  const body = paragraphs.filter(Boolean).join("\n\n");
  const facebook = buildCaption({
    title,
    excerpt: body,
    content: body,
    footer: `${facebookUrl}\n\n${BRAND_HASHTAGS}`,
    limit: FB_CAPTION_LIMIT,
    stripLinkUrls: false,
  });
  const instagram = buildCaption({
    title,
    excerpt: body,
    content: body,
    footer: `${instagramLead}\n${APP_URL}\n\n${BRAND_HASHTAGS}`,
    limit: IG_CAPTION_LIMIT,
    stripLinkUrls: true,
  });
  return { facebook, instagram };
}

const BRIEFING_STATE = path.join(ROOT, "data/meta-social-briefing");
const BRIEFING_HUBS = new Map([["sports", "Sports"], ["finance", "Finance"], ["careers", "Jobs"]]);

function isBriefingHoroscope(title) {
  return isHoroscope(title) || /\b(?:numerology|zodiac|tarot|rashi)\b|राशिफल|ज्योतिष/i.test(title);
}

function briefingTitle(phase) {
  return phase === "evening" ? "Evening briefing" : "Morning briefing";
}

function briefingPath(phase, dateKey) {
  return path.join(BRIEFING_STATE, `${dateKey}-${phase}.json`);
}

async function readBriefing(phase, dateKey) {
  const raw = await fs.promises.readFile(briefingPath(phase, dateKey), "utf8").catch(error => {
    if (error.code !== "ENOENT") throw error;
    return null;
  });
  return raw ? JSON.parse(raw) : null;
}

async function fetchBriefStories({ since, now, usedSlugs, usedTitles }) {
  const rows = await prisma.blog.findMany({
    where: { status: "PUBLISHED", publishedAt: { gte: since, lte: now }, isPaid: false, isPremium: false },
    orderBy: [{ views: "desc" }, { publishedAt: "desc" }],
    take: 80,
    select: { title: true, slug: true, excerpt: true, content: true, isFeatured: true, views: true, category: { select: { slug: true, name: true } } },
  });
  const stories = [];
  const seenSlugs = new Set(usedSlugs);
  const seenTitles = new Set(usedTitles);
  for (const row of rows) {
    const key = titleKey(row.title);
    if (!key || seenSlugs.has(row.slug) || seenTitles.has(key) || isBriefingHoroscope(row.title) || containsPrivateData(row.title)) continue;
    const excerpt = cleanTrendText(row.excerpt);
    const summary = cleanSummary(row.title, row.excerpt, row.content);
    stories.push({
      title: row.title, slug: row.slug, category: row.category?.slug,
      isFeatured: row.isFeatured, views: row.views,
      hub: BRIEFING_HUBS.get(row.category?.slug) ?? row.category?.name ?? "News",
      excerpt: containsPrivateData(excerpt) ? "" : excerpt,
      summary: containsPrivateData(summary) ? "" : summary,
    });
    seenSlugs.add(row.slug);
    seenTitles.add(key);
  }
  return stories;
}

function pickBriefStories(stories, phase) {
  const ranked = [...stories].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.views - a.views);
  const selected = [];
  const seenCategories = new Set();
  const take = (story) => {
    if (!story || selected.includes(story) || selected.length >= BRIEF_TARGET) return;
    selected.push(story);
    if (story.category) seenCategories.add(story.category);
  };
  if (phase === "morning") {
    for (const hub of BRIEFING_HUBS.keys()) take(ranked.find((story) => story.category === hub));
  }
  for (const story of ranked) {
    if (selected.length >= BRIEF_TARGET) break;
    if (story.category && seenCategories.has(story.category)) continue;
    take(story);
  }
  for (const story of ranked) take(story);
  return selected;
}

const TREND_ARCHIVE = path.join(ROOT, "data/meta-social-trend-feed");

function briefingSince(phase, now) {
  const day = istParts(now).dateKey;
  if (phase === "evening") return new Date(`${day}T00:00:00+05:30`);
  const lastEvening = new Date(`${day}T17:30:00+05:30`);
  lastEvening.setTime(lastEvening.getTime() - 86400000);
  return lastEvening;
}

async function captureTrendFeed() {
  const rows = await fetchJson(`${APP_URL}/api/trending`);
  if (!Array.isArray(rows) || rows.length === 0) return;
  const stamp = new Date();
  const bucket = Math.floor(stamp.getTime() / 1800000);
  await saveCardState(path.join(TREND_ARCHIVE, `${bucket}.json`), rows, true);
  const oldest = bucket - 144;
  const files = await fs.promises.readdir(TREND_ARCHIVE);
  await Promise.all(files.filter(name => /^\d+\.json$/.test(name) && Number.parseInt(name, 10) < oldest)
    .map(name => fs.promises.rm(path.join(TREND_ARCHIVE, name), { force: true })));
}

function briefingTrendItems(rows, since, now) {
  const seen = new Set();
  const items = [];
  for (const trend of rows) {
    const href = trendDestination(trend?.href);
    const title = cleanTrendText(trend?.title);
    const time = Date.parse(trend?.publishedAt);
    if (!href || seen.has(href) || !Number.isFinite(time) || time < since.getTime() || time > now.getTime() ||
        !/[\p{Script=Latin}\p{Script=Devanagari}]/u.test(title) ||
        /[^\p{Script=Latin}\p{Script=Devanagari}\p{M}\p{N}\p{P}\p{S}\s]/u.test(title) ||
        isBriefingHoroscope(title)) continue;
    const primary = (Array.isArray(trend.newsItems) ? trend.newsItems : []).find(item => {
      if (!item || !articleSourceUrl(item.url)) return false;
      const headline = cleanTrendText(item.title);
      const words = new Set(trendWords(headline));
      const terms = [...new Set(trendWords(title))];
      return terms.length > 0 && terms.filter(term => words.has(term)).length >= Math.ceil(terms.length * 0.65) &&
        !containsPrivateData(headline) && !isBriefingHoroscope(headline) &&
        !/[^\p{Script=Latin}\p{Script=Devanagari}\p{M}\p{N}\p{P}\p{S}\s]/u.test(headline);
    });
    if (!primary) continue;
    const summary = cleanTrendText(primary.title);
    seen.add(href);
    const size = String(trend.traffic ?? "").toUpperCase();
    const searches = Number.parseFloat(size.replaceAll(",", "")) * (size.includes("K") ? 1000 : size.includes("M") ? 1e6 : 1);
    items.push({ title, excerpt: summary, summary, href, hub: "Trending", searches: searches || 0, time });
  }
  return items.sort((a, b) => b.searches - a.searches || b.time - a.time);
}

async function loadBriefItems(phase, now = new Date()) {
  const since = briefingSince(phase, now);
  const [files, current, news] = await Promise.all([
    fs.promises.readdir(TREND_ARCHIVE).catch(error => {
      if (error.code !== "ENOENT") throw error;
      return [];
    }),
    fetchJson(`${APP_URL}/api/trending`).catch(() => []),
    fetchBriefStories({ since, now, usedSlugs: [], usedTitles: [] }),
  ]);
  const firstBucket = Math.floor(since.getTime() / 1800000);
  const snapshots = await Promise.all(files.filter(name => /^\d+\.json$/.test(name) && Number.parseInt(name, 10) >= firstBucket)
    .sort((a, b) => b.localeCompare(a))
    .map(async name => JSON.parse(await fs.promises.readFile(path.join(TREND_ARCHIVE, name), "utf8"))));
  const trends = briefingTrendItems([...(Array.isArray(current) ? current : []), ...snapshots.flat()], since, now);
  const selected = [...trends.slice(0, BRIEF_TARGET)];
  const represented = new Set(selected.flatMap(item => [titleKey(item.title), titleKey(item.summary)]));
  for (const story of pickBriefStories(news, phase)) {
    if (selected.length >= BRIEF_TARGET) break;
    if (represented.has(titleKey(story.title))) continue;
    selected.push(story);
  }
  return selected;
}

async function pickBriefingCard(phase, now, usage, existingStatus, { preview = false } = {}) {
  const id = `briefing${phase === "evening" ? "-evening" : ""}:${now.dateKey}`;
  const status = existingStatus ?? await cardDone(id);
  if (!preview && !hasAvailablePlatform(status, usage)) return null;

  const saved = await readBriefing(phase, now.dateKey);
  const retry = saved && (status.fbDone || status.igDone);
  const items = retry ? saved : await loadBriefItems(phase);
  if (items.length < (retry ? 1 : BRIEF_MINIMUM)) {
    log("skip briefing card", { phase, reason: "not-enough-fresh-public-stories", available: items.length });
    return null;
  }
  const title = briefingTitle(phase);
  return {
    type: "card",
    contentType: "BRIEFING",
    id,
    title,
    asReel: true,
    svg: briefingSvg(items, now.label, phase),
    briefingDraft: retry ? null : { phase, dateKey: now.dateKey, items, replace: Boolean(saved) },
    ...cardCaptions({
      title: `${title} · ${now.label}`,
      paragraphs: items.map(item => {
        return `${briefSnippet(item.title, 105)} — ${briefSnippet(item.summary, 72)}`;
      }),
      facebookUrl: items.map(item => `${item.title}: ${APP_URL}${item.href ?? `/blog/${encodeURIComponent(item.slug)}`}`).join("\n"),
      instagramLead: "Find these stories via the ContentVerse link in bio",
    }),
    ...status,
  };
}

async function fetchJson(url) {
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "user-agent": "ContentVerseIndiaBot/1.0 (+https://contentverse.co.in)" },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`Fetch failed ${res.status} for ${url}`);
  return res.json();
}

const TREND_WINDOW_START = 10 * 60 + 30;
const TREND_WINDOW_END = 21 * 60;
const TREND_MAX_AGE = 8 * 3600000;
const TREND_STATE = path.join(ROOT, "data/meta-social-trending");
const TREND_STOP_WORDS = new Set("the and for from with this that what when today news trending says after why how now new into over live on is are was has have at to as a of in by an be it or".split(" "));

function cleanTrendText(value) {
  return stripUrls(stripHtml(value)).replace(/\s+/g, " ").trim();
}

function trendWords(value) {
  return (String(value).toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [])
    .filter(word => word.length >= 2 && !TREND_STOP_WORDS.has(word));
}

function trendTopicKey(href) {
  return createHash("sha256").update(href).digest("hex").slice(0, 20);
}

function trendDestination(value) {
  if (typeof value !== "string" || !value.startsWith("/trending/")) return null;
  try {
    const url = new URL(value, APP_URL);
    const slug = decodeURIComponent(url.pathname.slice("/trending/".length));
    return url.origin === APP_URL && !url.search && !url.hash && /^[\p{L}\p{M}\p{N}-]+$/u.test(slug) ? url.pathname : null;
  } catch {
    return null;
  }
}

function articleSourceUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function extractTrendKeywords(title, headline) {
  const keywords = [title];
  const used = new Set(trendWords(title));
  const phrases = headline.match(/\b(?:[A-Z][a-z]+|[A-Z]{2,})(?:[ -]+(?:[A-Z][a-z]+|[A-Z]{2,})){0,2}\b/g) ?? [];
  const candidates = [...phrases, ...trendWords(headline).sort((a, b) => b.length - a.length)];
  for (const candidate of candidates) {
    const words = trendWords(candidate);
    if (candidate.length > 24 || !words.length || words.some(word => used.has(word))) continue;
    keywords.push(candidate);
    for (const word of words) used.add(word);
    if (keywords.length === 3) break;
  }
  return keywords;
}

function validateTrendStory(story) {
  if (!story || typeof story !== "object") return null;
  const href = trendDestination(story.href);
  const title = cleanTrendText(story.title);
  const reason = cleanTrendText(story.reason);
  const source = cleanTrendText(story.source);
  const sourceUrl = articleSourceUrl(story.sourceUrl);
  const keywords = Array.isArray(story.keywords) ? story.keywords.map(cleanTrendText) : [];
  if (!href || !sourceUrl || !title || title.length > 72 || reason.length < 35 ||
      reason.length > 260 || !source || source.length > 55 || keywords.length < 2 ||
      keywords.length > 3 || keywords.some(word => !word || word.length > 30) ||
      containsPrivateData([title, reason, ...keywords].join(" "))) return null;
  return { href, title, reason, source, sourceUrl, keywords };
}

function deriveTrendStory(trend) {
  if (!trend || typeof trend !== "object") return null;
  const title = cleanTrendText(trend.title);
  const published = Date.parse(trend.publishedAt);
  const age = Date.now() - published;
  const terms = [...new Set(trendWords(title))];
  if (!terms.length || !Number.isFinite(age) || age < -15 * 60000 || age > TREND_MAX_AGE ||
      title.length > 30 || !/^[\p{Script=Latin}\p{Script=Devanagari}\p{M}\p{N}\p{P}\s]+$/u.test(title) ||
      isHoroscope(title)) return null;
  const report = (Array.isArray(trend.newsItems) ? trend.newsItems : []).find(item => {
    if (!item || typeof item !== "object") return false;
    const headline = cleanTrendText(item.title);
    if (headline.length > 245 || headline.split(/\s+/).length > 24) return false;
    const words = new Set(trendWords(headline));
    const matches = terms.filter(term => words.has(term)).length;
    return matches >= Math.ceil(terms.length * 0.7) && words.size >= 5 &&
      !isHoroscope(headline) && articleSourceUrl(item.url);
  });
  if (!report) return null;
  const headline = cleanTrendText(report.title);
  return validateTrendStory({
    href: trend.href, title, reason: headline, source: report.source, sourceUrl: report.url,
    keywords: extractTrendKeywords(title, headline),
  });
}

function trendDraftPath(dateKey) {
  return path.join(TREND_STATE, `${dateKey}.json`);
}

async function getTrendDraft(dateKey) {
  const destination = trendDraftPath(dateKey);
  const raw = await fs.promises.readFile(destination, "utf8").catch(error => {
    if (error.code !== "ENOENT") throw error;
    return null;
  });
  if (!raw) return null;
  const draft = JSON.parse(raw);
  const story = validateTrendStory(draft.story);
  if (!story) throw new Error("Invalid saved trending draft");
  const savedAt = draft.savedAt ? Date.parse(draft.savedAt) : (await fs.promises.stat(destination)).mtimeMs;
  return { story, priority: Boolean(draft.priority), savedAt };
}

async function saveCardState(destination, data, replace = false) {
  const directory = path.dirname(destination);
  await fs.promises.mkdir(directory, { recursive: true, mode: 0o700 });
  const temporary = path.join(directory, `.${randomUUID()}.json`);
  try {
    await fs.promises.writeFile(temporary, JSON.stringify(data), { flag: "wx", mode: 0o600 });
    if (replace) await fs.promises.rename(temporary, destination);
    else await fs.promises.link(temporary, destination);
  } finally {
    await fs.promises.rm(temporary, { force: true });
  }
}

async function saveTrendDraft(dateKey, story, priority = false, replace = false) {
  await saveCardState(trendDraftPath(dateKey), {
    story, priority, savedAt: new Date().toISOString(),
  }, replace);
}

async function chooseTrendingStory() {
  const cutoff = new Date(Date.now() - 72 * 3600000);
  const [trends, previous] = await Promise.all([
    fetchJson(`${APP_URL}/api/trending`),
    prisma.metaPublishLog.findMany({
      where: { contentType: "TRENDING", status: "SUCCESS", createdAt: { gte: cutoff } },
      select: { contentId: true },
    }),
  ]);
  const used = new Set(previous.map(item => item.contentId.split(":").at(-1)));
  if (!Array.isArray(trends)) return null;
  for (const trend of trends) {
    const story = deriveTrendStory(trend);
    if (story && !used.has(trendTopicKey(story.href))) return story;
  }
  return null;
}

function buildTrendingCard(story, now, status) {
  const title = `Trending in India · ${story.title}`;
  const source = `Related coverage: ${story.source}`;
  return {
    type: "card",
    contentType: "TRENDING",
    id: `trending:${now.dateKey}:${trendTopicKey(story.href)}`,
    title,
    asReel: true,
    svg: trendingSvg(story, now.label),
    ...cardCaptions({
      title,
      paragraphs: [`Why it’s trending: ${story.reason}`, `Keywords: ${story.keywords.join(" · ")}`, source],
      facebookUrl: `Read the context: ${APP_URL}${story.href}\nSource: ${story.sourceUrl}`,
      instagramLead: `Read the context on ContentVerse via the link in bio. Search Trending for “${story.title}”.`,
    }),
    ...status,
  };
}

async function pickTrendingCard(usage, priorityOnly = false) {
  const now = istParts();
  const minutes = minutesNow(now);
  if (minutes >= TREND_WINDOW_END || (!priorityOnly && minutes < TREND_WINDOW_START)) return null;
  try {
    const draft = await getTrendDraft(now.dateKey);
    if (priorityOnly && !draft?.priority) return null;
    if (draft) {
      const id = `trending:${now.dateKey}:${trendTopicKey(draft.story.href)}`;
      const status = await cardDone(id);
      if (!hasAvailablePlatform(status, usage)) return null;
      if (status.fbDone || status.igDone || Date.now() - draft.savedAt <= TREND_MAX_AGE) {
        return buildTrendingCard(draft.story, now, status);
      }
      if (priorityOnly) return null;
    }
    const story = await chooseTrendingStory();
    if (!story) return null;
    const status = await cardDone(`trending:${now.dateKey}:${trendTopicKey(story.href)}`);
    if (!hasAvailablePlatform(status, usage)) return null;
    return {
      ...buildTrendingCard(story, now, status),
      newTrendDraft: story,
      replaceTrendDraft: Boolean(draft),
      trendDateKey: now.dateKey,
    };
  } catch (error) {
    log("skip trending card", { reason: error instanceof Error ? error.message : "trend-unavailable" });
    return null;
  }
}

async function queueTrendingStory(file) {
  const story = validateTrendStory(JSON.parse(await fs.promises.readFile(file, "utf8")));
  if (!story) throw new Error("Invalid editorial story. Provide a topic, keywords, original context and source.");
  const now = istParts();
  if (minutesNow(now) >= TREND_WINDOW_END) throw new Error("The trending publishing window has closed for today");
  await saveTrendDraft(now.dateKey, story, true);
  log("trending story queued", { date: now.dateKey, title: story.title, path: story.href });
}

function cricketPriority(match) {
  const text = `${match.team1} ${match.team2} ${match.series}`.toLowerCase();
  if (/\bindia\b|\bipl\b|indian street/.test(text)) return 0;
  if (/t20i|odi|test|tour|series/.test(text)) return 1;
  return 2;
}

async function loadUpcomingCricketMatches() {
  const res = await fetch(ESPN_CRICKET_URL, {
    cache: "no-store",
    headers: { "user-agent": "Mozilla/5.0" },
  });
  if (!res.ok) throw new Error(`Cricket fetch failed (${res.status})`);
  const payload = await res.json();
  const leagues = payload?.sports?.[0]?.leagues || [];
  const matches = [];
  for (const league of leagues) {
    for (const event of league.events || []) {
      const state = event.status?.type?.state || event.fullStatus?.type?.state || "";
      if (state === "post") continue;
      const start = new Date(event.date);
      if (Number.isNaN(start.getTime())) continue;
      const competitors = event.competitors || [];
      const team1 = competitors[0]?.displayName || competitors[0]?.name;
      const team2 = competitors[1]?.displayName || competitors[1]?.name;
      if (!team1 || !team2) continue;
      matches.push({
        id: String(event.id),
        team1,
        team2,
        series: league.name || event.name || "Cricket",
        venue: event.location || "",
        start,
        state,
      });
    }
  }
  return matches;
}

async function cricketPostedToday(dateKey) {
  const since = new Date(Date.now() - 30 * 3600000);
  const rows = await prisma.metaPublishLog.findMany({
    where: {
      status: "SUCCESS",
      contentType: "CRICKET",
      createdAt: { gte: since },
    },
    select: { contentId: true, createdAt: true },
  });
  const ids = new Set(
    rows
      .filter((row) => istParts(row.createdAt).dateKey === dateKey)
      .map((row) => row.contentId)
  );
  return ids;
}

async function cardDone(contentId) {
  const fbDone = await alreadySucceeded(contentId, "FACEBOOK");
  const igDone = await alreadySucceeded(contentId, "INSTAGRAM");
  return { fbDone, igDone, done: fbDone && igDone };
}

function hasAvailablePlatform(status, usage) {
  return !status.fbDone ||
    (!status.igDone && usage.instagram < IG_API_DAILY_CAP);
}

const NIFTY_SYMBOL = "^NSEI";
const SENSEX_SYMBOL = "^BSESN";
const MARKET_OPEN_MINUTE = 9 * 60 + 15;
const MARKET_CLOSE_MINUTE = 15 * 60 + 30;
let marketQuoteClient;

function verifiedMarketQuote(raw, phase, instant) {
  const timestamp = new Date(raw?.regularMarketTime ?? NaN);
  const age = instant.getTime() - timestamp.getTime();
  if (!Number.isFinite(age) || age < -2 * 60000 ||
      !Number.isFinite(raw.regularMarketPrice) || raw.regularMarketPrice <= 0 ||
      !Number.isFinite(raw.regularMarketChangePercent)) return null;
  const session = istParts(timestamp);
  if (session.dateKey !== istParts(instant).dateKey) return null;
  const minute = minutesNow(session);
  if (phase === "open") {
    if (minute < MARKET_OPEN_MINUTE || minute >= MARKET_CLOSE_MINUTE ||
        age > 25 * 60000 || raw.marketState !== "REGULAR") return null;
  } else if (minute < MARKET_CLOSE_MINUTE - 1 || minute > 16 * 60 + 15 ||
             !["POST", "POSTPOST", "CLOSED", "PREPRE"].includes(raw.marketState)) {
    return null;
  }
  return { symbol: raw.symbol, price: raw.regularMarketPrice, changePercent: raw.regularMarketChangePercent, timestamp };
}

function marketIndexQuote(raw, phase, instant) {
  const verified = verifiedMarketQuote(raw, phase, instant);
  if (!verified || phase === "close") return verified;
  const opening = raw.regularMarketOpen;
  const previous = raw.regularMarketPreviousClose;
  if (!Number.isFinite(opening) || opening <= 0 || !Number.isFinite(previous) || previous <= 0) return null;
  return { ...verified, price: opening, changePercent: (opening - previous) / previous * 100 };
}

function previewMarketQuote(raw, instant) {
  const timestamp = new Date(raw?.regularMarketTime ?? NaN);
  if (!Number.isFinite(raw?.regularMarketPrice) || raw.regularMarketPrice <= 0) return null;
  if (!Number.isFinite(raw?.regularMarketChangePercent)) return null;
  return {
    symbol: raw.symbol,
    price: raw.regularMarketPrice,
    changePercent: raw.regularMarketChangePercent,
    timestamp: Number.isFinite(timestamp.getTime()) ? timestamp : instant,
  };
}

async function loadMarketPreviewSnapshot(instant = new Date()) {
  const { NIFTY50_SYMBOLS } = await import("../lib/finance/constants.ts");
  const moverSymbols = [...new Set(NIFTY50_SYMBOLS)];
  if (!marketQuoteClient) {
    const YahooFinance = require("yahoo-finance2").default;
    marketQuoteClient = new YahooFinance({ suppressNotices: ["yahooSurvey"] });
  }
  const raw = await marketQuoteClient.quote([NIFTY_SYMBOL, SENSEX_SYMBOL, ...moverSymbols], {}, {
    fetchOptions: { signal: AbortSignal.timeout(12000) },
  });
  const rows = new Map((Array.isArray(raw) ? raw : [raw]).map((quote) => [quote.symbol, quote]));
  const nifty = previewMarketQuote(rows.get(NIFTY_SYMBOL), instant);
  const sensex = previewMarketQuote(rows.get(SENSEX_SYMBOL), instant);
  if (!nifty || !sensex) return null;
  const movers = moverSymbols.map((symbol) => previewMarketQuote(rows.get(symbol), instant)).filter(Boolean);
  return {
    nifty,
    sensex,
    quotedAt: new Date(Math.min(nifty.timestamp.getTime(), sensex.timestamp.getTime())),
    topGainers: movers.filter((quote) => quote.changePercent > 0).sort((a, b) => b.changePercent - a.changePercent),
    topLosers: movers.filter((quote) => quote.changePercent < 0).sort((a, b) => a.changePercent - b.changePercent),
  };
}

async function loadMarketSnapshot(phase, instant = new Date()) {
  const { NIFTY50_SYMBOLS } = await import("../lib/finance/constants.ts");
  const moverSymbols = [...new Set(NIFTY50_SYMBOLS)];
  if (!marketQuoteClient) {
    const YahooFinance = require("yahoo-finance2").default;
    marketQuoteClient = new YahooFinance({ suppressNotices: ["yahooSurvey"] });
  }
  const raw = await marketQuoteClient.quote([NIFTY_SYMBOL, SENSEX_SYMBOL, ...moverSymbols], {}, {
    fetchOptions: { signal: AbortSignal.timeout(12000) },
  });
  const rows = new Map((Array.isArray(raw) ? raw : [raw]).map(quote => [quote.symbol, quote]));
  const nifty = marketIndexQuote(rows.get(NIFTY_SYMBOL), phase, instant);
  const sensex = marketIndexQuote(rows.get(SENSEX_SYMBOL), phase, instant);
  if (!nifty || !sensex) return null;
  const movers = moverSymbols.map(symbol => verifiedMarketQuote(rows.get(symbol), phase, instant)).filter(Boolean);
  if (movers.length < Math.ceil(moverSymbols.length * 0.8)) {
    log("skip incomplete market movers", { phase, verified: movers.length, expected: moverSymbols.length });
    return null;
  }
  return {
    nifty,
    sensex,
    quotedAt: new Date(Math.min(nifty.timestamp.getTime(), sensex.timestamp.getTime())),
    topGainers: movers.filter(quote => quote.changePercent > 0).sort((a, b) => b.changePercent - a.changePercent),
    topLosers: movers.filter(quote => quote.changePercent < 0).sort((a, b) => a.changePercent - b.changePercent),
  };
}

const FUNNY_CARTOON_SKITS = [
  {
    tag: "SALARY DAY",
    aName: "ROHIT",
    bName: "UPI APP",
    setup: "1st Tarikh: Aaj toh main ameer hoon! Party meri taraf se!",
    twist: "5th Tarikh: Rent + EMI + Swiggy = Balance ₹47.50!",
    punch: "Ab mahina bhar sirf Chai-Parle-G chalega! 😂",
    bg1: "#1e1b4b", bg2: "#31102f", bg3: "#0f172a", accent: "#fbbf24",
  },
  {
    tag: "INDIAN FRIEND",
    aName: "AMAN",
    bName: "RAHUL",
    setup: "Bhai kahan pahuncha? Movie 10 minute mein start ho rahi hai!",
    twist: "Bas nikal gaya bhai, 5 minute mein gate pe milta hoon!",
    punch: "Reality: Abhi abhi towel leke nahane gaya hai! 🚿😂",
    bg1: "#0f172a", bg2: "#1e293b", bg3: "#172554", accent: "#38bdf8",
  },
  {
    tag: "MUMMY LOGIC",
    aName: "BETA",
    bName: "MUMMY",
    setup: "Mummy sar mein dard ho raha hai aur neend nahi aa rahi...",
    twist: "Aur chalao raat bhar wo phone! Saari bimari usi ki hai!",
    punch: "Sar dard ho ya baarish — galti hamesha phone ki! 📱😂",
    bg1: "#271430", bg2: "#1e1b4b", bg3: "#0c1829", accent: "#f472b6",
  },
  {
    tag: "CHAI DIET",
    aName: "NEHA",
    bName: "SAMOSA",
    setup: "Aaj se strict diet! No sugar, no oil, only healthy salad!",
    twist: "Baarish shuru + garma-garam Adrak Chai & Samosa ready!",
    punch: "Diet kal Monday se pakka start karenge! ☕😂",
    bg1: "#1c1917", bg2: "#29180d", bg3: "#0f172a", accent: "#fb923c",
  },
  {
    tag: "WFH LIFE",
    aName: "BOSS",
    bName: "EMPLOYEE",
    setup: "Everyone please turn ON your camera for a quick team photo!",
    twist: "Upar formal shirt, neeche 5 saal purana comfy pajama!",
    punch: "Thank God laptop camera sirf kandhe tak dikhata hai! 👔😂",
    bg1: "#0c1a2e", bg2: "#172554", bg3: "#111827", accent: "#34d399",
  },
  {
    tag: "PAPA & AC",
    aName: "SON",
    bName: "PAPA",
    setup: "Bahar 44°C garmi hai, AC 18°C pe kar deta hoon!",
    twist: "Papa enters: Bijli ka bill tera padosi bharega? 26°C + Pankha!",
    punch: "Indian dads can sense 18°C from 3 rooms away! ❄️😂",
    bg1: "#082f49", bg2: "#1e1b4b", bg3: "#0f172a", accent: "#22d3ee",
  },
  {
    tag: "EXAM NIGHT",
    aName: "STUDENT",
    bName: "SYLLABUS",
    setup: "Exam ko abhi 12 ghante hain, aaram se 5 chapters ho jayenge!",
    twist: "PDF khola toh pata chala har chapter mein 48 pages hain!",
    punch: "Ab bhagwan aur 'Important Questions' ka hi sahara hai! 📚😂",
    bg1: "#1e1b4b", bg2: "#3b0764", bg3: "#0f172a", accent: "#c084fc",
  },
  {
    tag: "GULLY CRICKET",
    aName: "BATSMAN",
    bName: "BOWLER",
    setup: "First ball pe clean bowled ho gaya! Out!!",
    twist: "Nahi bhai, ye toh 'Trial Ball' thi! Ab asli match start!",
    punch: "Jiska bat, uske rules — aaj bhi sabse bada kanoon! 🏏😂",
    bg1: "#064e3b", bg2: "#0f172a", bg3: "#1e293b", accent: "#4ade80",
  },
];

function cartoonSceneSvg(skit, sceneIndex, dateLabel) {
  const font = "Noto Sans, Noto Sans Devanagari, DejaVu Sans, sans-serif";
  const bg = sceneIndex === 0 ? skit.bg1 : sceneIndex === 1 ? skit.bg2 : skit.bg3;
  const speaker = sceneIndex === 0 ? skit.aName : sceneIndex === 1 ? skit.bName : "MORAL OF THE DAY";
  const lineText = sceneIndex === 0 ? skit.setup : sceneIndex === 1 ? skit.twist : skit.punch;
  const badgeText = sceneIndex === 0 ? "PART 1 · SETUP" : sceneIndex === 1 ? "PART 2 · TWIST" : "PUNCHLINE 😂";
  const lines = wrapLines(lineText, 22, 4);

  // Expressive vector cartoon character (different mood per scene)
  const skin = sceneIndex === 1 ? "#fde68a" : "#fed7aa";
  const shirt = sceneIndex === 0 ? "#2563eb" : sceneIndex === 1 ? "#db2777" : "#059669";
  const mouth =
    sceneIndex === 0
      ? `<path d="M495 955 Q540 990 585 955" fill="none" stroke="#111827" stroke-width="10" stroke-linecap="round"/>`
      : sceneIndex === 1
        ? `<ellipse cx="540" cy="968" rx="28" ry="34" fill="#111827"/><ellipse cx="540" cy="980" rx="16" ry="12" fill="#f43f5e"/>`
        : `<path d="M485 948 Q540 1018 595 948 Z" fill="#111827"/><path d="M510 976 Q540 996 570 976" fill="#fb7185"/>`;
  const brows =
    sceneIndex === 1
      ? `<path d="M455 838 L505 858" stroke="#111827" stroke-width="10" stroke-linecap="round"/><path d="M625 838 L575 858" stroke="#111827" stroke-width="10" stroke-linecap="round"/>`
      : `<path d="M455 848 Q482 830 510 848" fill="none" stroke="#111827" stroke-width="9" stroke-linecap="round"/><path d="M570 848 Q598 830 625 848" fill="none" stroke="#111827" stroke-width="9" stroke-linecap="round"/>`;

  const bubbleY = 300;
  const bubbleH = 380;
  const textStartY = bubbleY + 120;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
    <rect width="1080" height="1920" fill="${bg}"/>
    <circle cx="160" cy="240" r="220" fill="${skit.accent}" fill-opacity=".10"/>
    <circle cx="940" cy="1660" r="260" fill="${skit.accent}" fill-opacity=".10"/>

    <!-- Top Comic Header -->
    <rect x="72" y="96" width="936" height="92" rx="24" fill="#0b1220" fill-opacity=".75" stroke="${skit.accent}" stroke-opacity=".5" stroke-width="3"/>
    <rect x="96" y="118" width="240" height="48" rx="14" fill="${skit.accent}"/>
    <text x="216" y="150" text-anchor="middle" fill="#111827" font-family="${font}" font-size="22" font-weight="900">${xmlEscape(skit.tag)}</text>
    <text x="980" y="151" text-anchor="end" fill="#e2e8f0" font-family="${font}" font-size="22" font-weight="700">${xmlEscape(badgeText)}</text>

    <!-- Comic Speech Bubble -->
    <rect x="84" y="${bubbleY}" width="912" height="${bubbleH}" rx="42" fill="#ffffff" stroke="#111827" stroke-width="8"/>
    <polygon points="480,${bubbleY + bubbleH - 4} 540,${bubbleY + bubbleH + 74} 610,${bubbleY + bubbleH - 4}" fill="#ffffff" stroke="#111827" stroke-width="8"/>
    <rect x="470" y="${bubbleY + bubbleH - 12}" width="150" height="20" fill="#ffffff"/>
    <text x="136" y="${bubbleY + 60}" fill="${shirt}" font-family="${font}" font-size="24" font-weight="900">${xmlEscape(speaker)}:</text>
    ${lines.map((line, i) => `<text x="540" y="${textStartY + i * 64}" text-anchor="middle" fill="#0f172a" font-family="${font}" font-size="48" font-weight="800">${xmlEscape(line)}</text>`).join("")}

    <!-- Cartoon Character -->
    <rect x="330" y="1090" width="420" height="360" rx="120" fill="${shirt}" stroke="#111827" stroke-width="10"/>
    <rect x="495" y="1030" width="90" height="90" rx="28" fill="${skin}" stroke="#111827" stroke-width="8"/>
    <circle cx="540" cy="900" r="175" fill="${skin}" stroke="#111827" stroke-width="10"/>
    <path d="M372 865 Q410 725 540 725 Q670 725 708 865 Q640 790 540 795 Q440 790 372 865 Z" fill="#1e293b" stroke="#111827" stroke-width="8"/>
    ${brows}
    <circle cx="482" cy="892" r="28" fill="#ffffff" stroke="#111827" stroke-width="6"/>
    <circle cx="598" cy="892" r="28" fill="#ffffff" stroke="#111827" stroke-width="6"/>
    <circle cx="${sceneIndex === 1 ? 488 : 482}" cy="892" r="13" fill="#111827"/>
    <circle cx="${sceneIndex === 1 ? 604 : 598}" cy="892" r="13" fill="#111827"/>
    ${mouth}

    <!-- Bottom Brand Strip -->
    <rect x="72" y="1680" width="936" height="128" rx="28" fill="#0b1220" fill-opacity=".86" stroke="${skit.accent}" stroke-opacity=".55" stroke-width="3"/>
    <text x="540" y="1736" text-anchor="middle" fill="${skit.accent}" font-family="${font}" font-size="30" font-weight="900">DAILY DESI CARTOON  ·  TAG A FRIEND 😂</text>
    <text x="540" y="1782" text-anchor="middle" fill="#cbd5e1" font-family="${font}" font-size="22" font-weight="700">CONTENTVERSE.CO.IN  ·  ${xmlEscape(dateLabel)}</text>
  </svg>`;
}

async function generateCartoonReelMp4(skit, dateLabel, key) {
  const safeKey = String(key).replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 80);
  const mp4Name = `meta-cartoon-${safeKey}.mp4`;
  const coverName = `meta-cartoon-${safeKey}-cover.jpg`;
  const mp4Dest = path.join(UPLOAD_DIR, mp4Name);
  const coverDest = path.join(UPLOAD_DIR, coverName);

  const existingMp4 = await fs.promises.stat(mp4Dest).catch(() => null);
  const existingCover = await fs.promises.stat(coverDest).catch(() => null);
  if (existingMp4?.isFile() && existingMp4.size > 15000 && existingCover?.isFile() && existingCover.size > 1000) {
    return {
      reel: { url: `${APP_URL}/uploads/${mp4Name}`, filePath: mp4Dest },
      cover: { url: `${APP_URL}/uploads/${coverName}`, filePath: coverDest },
    };
  }

  const tmpFiles = [];
  try {
    await fs.promises.mkdir(UPLOAD_DIR, { recursive: true });
    for (let i = 0; i < 3; i++) {
      const svg = cartoonSceneSvg(skit, i, dateLabel);
      const framePath = path.join(UPLOAD_DIR, `.${safeKey}-f${i}-${randomUUID()}.png`);
      tmpFiles.push(framePath);
      await sharp(Buffer.from(svg)).png().toFile(framePath);
      if (i === 2) {
        await sharp(Buffer.from(svg)).jpeg({ quality: 88, mozjpeg: true }).toFile(coverDest);
      }
    }

    const tmpMp4 = path.join(UPLOAD_DIR, `.${mp4Name}.${randomUUID()}.tmp.mp4`);
    tmpFiles.push(tmpMp4);
    const ffmpegBin = fs.existsSync("/usr/local/bin/ffmpeg") ? "/usr/local/bin/ffmpeg" : "ffmpeg";
    await execFileAsync(
      ffmpegBin,
      [
        "-y",
        "-loop", "1", "-t", "3", "-i", tmpFiles[0],
        "-loop", "1", "-t", "3", "-i", tmpFiles[1],
        "-loop", "1", "-t", "3.5", "-i", tmpFiles[2],
        "-f", "lavfi", "-i", "sine=frequency=330:sample_rate=44100:duration=9.5",
        "-filter_complex",
        "[0:v]zoompan=z='min(zoom+0.001,1.06)':d=75:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=25[v0];" +
        "[1:v]zoompan=z='min(zoom+0.001,1.06)':d=75:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=25[v1];" +
        "[2:v]zoompan=z='min(zoom+0.001,1.06)':d=88:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=25[v2];" +
        "[v0][v1][v2]concat=n=3:v=1:a=0[v];" +
        "[3:a]volume=0.04,afade=t=in:ss=0:d=0.4,afade=t=out:st=8.7:d=0.8[a]",
        "-map", "[v]",
        "-map", "[a]",
        "-t", "9.5",
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "24",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        tmpMp4,
      ],
      { timeout: 60000 }
    );
    await fs.promises.rename(tmpMp4, mp4Dest);
    return {
      reel: { url: `${APP_URL}/uploads/${mp4Name}`, filePath: mp4Dest },
      cover: { url: `${APP_URL}/uploads/${coverName}`, filePath: coverDest },
    };
  } catch (err) {
    log("cartoon reel build failed", { key, error: err instanceof Error ? err.message : String(err) });
    return null;
  } finally {
    for (const f of tmpFiles) {
      await fs.promises.unlink(f).catch(() => {});
    }
  }
}

async function buildCartoonCard(id, now, status) {
  const dayNum = Number(now.dateKey.replaceAll("-", "")) || 1;
  const skit = FUNNY_CARTOON_SKITS[dayNum % FUNNY_CARTOON_SKITS.length];
  const title = `Daily Desi Cartoon · ${skit.tag}`;
  const rendered = await generateCartoonReelMp4(skit, now.label, `${id}-${dayNum % 1000}`);
  return {
    type: "card",
    contentType: "REEL",
    id,
    title,
    asReel: true,
    preRenderedMedia: rendered,
    svg: cartoonSceneSvg(skit, 2, now.label),
    ...cardCaptions({
      title: `${skit.tag} 😂`,
      paragraphs: [skit.setup, skit.twist, skit.punch],
      facebookUrl: `Watch daily cartoons & tools on ${APP_URL}`,
      instagramLead: "Tag that friend who always does this! 😂 Follow @contentverse.co.in for daily desi cartoons.",
    }),
    ...status,
  };
}

function goldRateSvg(gold, silver, dateLabel) {
  const font = "Noto Sans, Noto Sans Devanagari, DejaVu Sans, sans-serif";
  const accent = "#fbbf24";
  const lead = gold.rates[0];
  const cities = gold.rates.slice(0, 5);
  const rows = cities.map((c, i) => {
    const y = 610 + i * 96;
    return `
      <rect x="72" y="${y}" width="936" height="80" rx="18" fill="#131e33" stroke="${accent}" stroke-opacity=".28"/>
      <text x="108" y="${y + 49}" fill="#f8fafc" font-family="${font}" font-size="26" font-weight="800">${xmlEscape(c.city)}</text>
      <text x="640" y="${y + 49}" text-anchor="end" fill="#fde68a" font-family="${font}" font-size="24" font-weight="700">22K: ₹${c.gold22k.toLocaleString("en-IN")}</text>
      <text x="972" y="${y + 49}" text-anchor="end" fill="${accent}" font-family="${font}" font-size="25" font-weight="800">24K: ₹${c.gold24k.toLocaleString("en-IN")}</text>`;
  }).join("");
  const hero = `
    <rect x="72" y="264" width="454" height="240" rx="26" fill="#182338" stroke="${accent}" stroke-opacity=".45" stroke-width="2"/>
    <text x="108" y="318" fill="#fde68a" font-family="${font}" font-size="22" font-weight="800">24K GOLD (10 GRAMS)</text>
    <text x="108" y="395" fill="#ffffff" font-family="${font}" font-size="52" font-weight="900">₹${lead.gold24k.toLocaleString("en-IN")}</text>
    <text x="108" y="458" fill="#cbd5e1" font-family="${font}" font-size="22" font-weight="700">22K: ₹${lead.gold22k.toLocaleString("en-IN")}  ·  18K: ₹${lead.gold18k.toLocaleString("en-IN")}</text>

    <rect x="554" y="264" width="454" height="240" rx="26" fill="#131e33" stroke="#94a3b8" stroke-opacity=".4" stroke-width="2"/>
    <text x="590" y="318" fill="#cbd5e1" font-family="${font}" font-size="22" font-weight="800">SILVER (1 KILOGRAM)</text>
    <text x="590" y="395" fill="#ffffff" font-family="${font}" font-size="52" font-weight="900">₹${silver.perKg.toLocaleString("en-IN")}</text>
    <text x="590" y="458" fill="#94a3b8" font-family="${font}" font-size="22" font-weight="700">Per 10g: ₹${silver.per10g.toLocaleString("en-IN")}  ·  1g: ₹${silver.perGram}</text>

    <text x="76" y="574" fill="${accent}" font-family="${font}" font-size="22" font-weight="800">CITY-WISE GOLD RATES TODAY (PER 10G)</text>
    ${rows}
    <rect x="72" y="1116" width="936" height="84" rx="20" fill="${accent}"/>
    <text x="540" y="1167" text-anchor="middle" fill="#111827" font-family="${font}" font-size="24" font-weight="900">SOURCE: ${xmlEscape(String(gold.source || "LIVE").toUpperCase())}  ·  CONTENTVERSE.CO.IN/GOLD-RATE-TODAY</text>`;
  return cardShell(dateLabel, "Gold & Silver Rate Today", hero, accent, { module: SOCIAL_MODULES.market });
}

async function buildGoldRateCard(id, now, status) {
  try {
    const [gold, silver] = await Promise.all([
      fetchJson(`${APP_URL}/api/goldverse/gold-price`),
      fetchJson(`${APP_URL}/api/goldverse/silver-price`),
    ]);
    const lead = gold?.rates?.[0];
    if (!lead || lead.gold24k < 45000 || lead.gold24k > 250000) return null;
    const title = `Gold Rate Today (${now.label}) — 24K ₹${lead.gold24k.toLocaleString("en-IN")} | 22K ₹${lead.gold22k.toLocaleString("en-IN")}`;
    return {
      type: "card",
      contentType: "GOLD",
      id,
      title,
      asReel: true,
      svg: goldRateSvg(gold, silver, now.label),
      ...cardCaptions({
        title,
        paragraphs: [
          `24K Gold (10g): ₹${lead.gold24k.toLocaleString("en-IN")} | 22K Gold (10g): ₹${lead.gold22k.toLocaleString("en-IN")}`,
          `Silver (1 Kg): ₹${silver.perKg.toLocaleString("en-IN")} (Source: ${gold.source})`,
        ],
        facebookUrl: `Check all city gold rates & making charge calculator: ${APP_URL}/gold-rate-today`,
        instagramLead: `Check city-wise 22K/24K gold & silver rates on ContentVerse: ${APP_URL}/gold-rate-today`,
      }),
      ...status,
    };
  } catch (err) {
    log("gold rate card skipped", { error: err instanceof Error ? err.message : String(err) });
    return null;
  }
}

const SCHEDULED_POST_SLOTS = [
  { kind: "briefing", phase: "morning", prefix: "briefing", start: 7 * 60, holdUntil: 7 * 60 + 11, end: 8 * 60 + 30 },
  { kind: "gold", phase: "daily", prefix: "gold-daily", start: 8 * 60 + 45, holdUntil: 9 * 60 + 15, end: 11 * 60 + 30 },
  { kind: "market", phase: "open", prefix: "market-open", start: 9 * 60 + 30, holdUntil: 10 * 60 + 1, end: 11 * 60 },
  { kind: "market", phase: "close", prefix: "market-close", start: 15 * 60 + 30, holdUntil: 16 * 60 + 1, end: 21 * 60 },
  { kind: "cartoon", phase: "daily", prefix: "cartoon-daily", start: 17 * 60 + 30, holdUntil: 17 * 60 + 45, end: 22 * 60 + 30 },
  { kind: "briefing", phase: "evening", prefix: "briefing-evening", start: 19 * 60, holdUntil: 19 * 60 + 11, end: 21 * 60 + 30 },
];

function scheduledPostingPlan(now) {
  const minute = minutesNow(now);
  return SCHEDULED_POST_SLOTS.filter(slot => minute < slot.end && (slot.kind !== "market" || isWeekdayIst(now)))
    .map(slot => ({
      ...slot,
      due: minute >= slot.start,
      id: `${slot.prefix}:${now.dateKey}`,
    }));
}

async function planScheduledPublishing(now, usage) {
  const pending = await Promise.all(scheduledPostingPlan(now).map(async slot => ({
    ...slot, status: await cardDone(slot.id),
  })));
  const due = pending.filter(slot => slot.due && hasAvailablePlatform(slot.status, usage))
    .sort((a, b) => b.start - a.start);
  for (const slot of due) {
    if (slot.kind === "briefing") {
      const card = await pickBriefingCard(slot.phase, now, usage, slot.status);
      if (card) return { card };
    } else if (slot.kind === "cartoon") {
      return { card: await buildCartoonCard(slot.id, now, slot.status) };
    } else if (slot.kind === "gold") {
      const card = await buildGoldRateCard(slot.id, now, slot.status);
      if (card) return { card };
    } else {
      try {
        const hub = await loadMarketSnapshot(slot.phase);
        if (hub) return { card: marketCard(slot.phase, slot.id, hub, now, slot.status) };
        log("market quotes pending", { phase: slot.phase, reason: "session-data-unverified" });
      } catch (error) {
        log("market quotes pending", { phase: slot.phase, reason: error instanceof Error ? error.message : "quote-fetch-failed" });
      }
    }
  }

  return {
    usage: {
      ...usage,
      instagram: usage.instagram + pending.filter(slot => !slot.status.igDone).length,
    },
  };
}

async function pickPublicCard(usage) {
  const now = istParts();
  const postedCricket = await cricketPostedToday(now.dateKey);
  if (postedCricket.size < CRICKET_DAILY_CAP) {
    try {
      const matches = await loadUpcomingCricketMatches();
      const due = matches
        .map((match) => ({
          ...match,
          deltaMin: (match.start.getTime() - Date.now()) / 60000,
        }))
        .filter((match) => match.deltaMin <= 180 && match.deltaMin >= -40)
        .filter((match) => !postedCricket.has(`cricket:${match.id}`))
        .sort((a, b) => cricketPriority(a) - cricketPriority(b) || a.start - b.start);
      const match = due[0];
      if (match) {
        const contentId = `cricket:${match.id}`;
        const status = await cardDone(contentId);
        if (!status.done) {
          const whenLabel = `${istClock(match.start)} IST`;
          const statusLabel = match.state === "in" ? "Underway"
            : match.deltaMin <= 0 ? "Scheduled start time" : "Starts soon";
          const paragraphs = [
            `${match.team1} vs ${match.team2}`,
            match.series,
            `Start time: ${whenLabel}`,
            match.venue ? `Venue: ${match.venue}` : "",
            "This is a public match-start card. Live scores and the cricket hub are on ContentVerse.",
          ];
          const captions = cardCaptions({
            title: `${match.team1} vs ${match.team2}`,
            paragraphs,
            facebookUrl: `Cricket hub: ${APP_URL}/sports`,
            instagramLead: "Cricket hub: link in bio",
          });
          return {
            type: "card",
            contentType: "CRICKET",
            id: contentId,
            title: `${match.team1} vs ${match.team2}`,
            svg: cricketSvg(
              {
                team1: match.team1,
                team2: match.team2,
                series: match.series,
                venue: match.venue,
                whenLabel,
                statusLabel,
              },
              now.label
            ),
            ...captions,
            ...status,
          };
        }
      }
    } catch (err) {
      log("skip cricket card", { reason: err instanceof Error ? err.message : "cricket-fetch-failed" });
    }
  }

  return null;
}

function marketCard(phase, contentId, hub, now, status, { preview = false } = {}) {
  const gainers = hub.topGainers.slice(0, MARKET_MOVER_COUNT);
  const losers = hub.topLosers.slice(0, MARKET_MOVER_COUNT);
  const title = phase === "open" ? "Market open snapshot" : "Market close snapshot";
  const levelLabel = phase === "open" ? "opening level" : preview ? "latest level" : "closing level";
  const paragraphs = [
    `Quote time: ${now.label}, ${istClock(hub.quotedAt)} IST (Yahoo Finance)`,
    `Nifty 50 ${levelLabel}: ${money(hub.nifty.price)} (${signedPct(hub.nifty.changePercent)})`,
    `Sensex ${levelLabel}: ${money(hub.sensex.price)} (${signedPct(hub.sensex.changePercent)})`,
    `Top 5 gainers: ${gainers.map((q) => `${shortSymbol(q.symbol)} ${signedPct(q.changePercent)}`).join(", ") || "not available"}`,
    `Top 5 losers: ${losers.map((q) => `${shortSymbol(q.symbol)} ${signedPct(q.changePercent)}`).join(", ") || "not available"}`,
    preview && phase === "close"
      ? "Closing levels are confirmed after the market session. This preview uses the latest public quotes."
      : "",
    "This card uses public index and Nifty 50 mover data. It is a market snapshot, not investment advice, and it does not use anyone's personal watchlist.",
  ];
  const captions = cardCaptions({
    title: `${title} · ${now.label}`,
    paragraphs,
    facebookUrl: `Market page: ${APP_URL}/finance`,
    instagramLead: "Market page: link in bio",
  });
  const svg = marketSvg(phase, hub, now.label);
  return {
    type: "card",
    contentType: "MARKET",
    id: contentId,
    title,
    svg,
    assetKey: `${contentId.replace(":", "-")}-${toolCardKey(svg).slice(5)}`,
    ...captions,
    ...status,
  };
}

const FEATURED_SPOTLIGHTS = [
  {
    id: "compress-pdf", type: "TOOL", section: "Everyday tools", title: "Compress PDF",
    path: "/tools/compress-pdf",
    points: ["Reduce PDF size for uploads", "Compare before and after sizes", "Process files in your browser"],
    example: "Try it before uploading a PDF form with a file-size limit.",
  },
  {
    id: "schemes", type: "SCHEME", section: "Government schemes", title: "Find a Yojana",
    path: "/yojanaverse",
    points: ["Browse Central and State schemes", "Review eligibility and documents", "Open the official scheme portal"],
    example: "Explore education schemes and check what documents you need.",
  },
  {
    id: "attendance", type: "TOOL", section: "Student tools", title: "Attendance Calculator",
    path: "/tools/education/attendance-calculator",
    points: ["Check your current attendance", "Plan for a 75% or 85% target", "See how many classes you need"],
    example: "Attended 30 out of 40 classes? Your attendance is 75%.",
  },
  {
    id: "jobs", type: "JOBS", section: "Careers", title: "Explore Jobs in India",
    path: "/jobs",
    points: ["Browse government job updates", "See admit card and vacancy notices", "Find private-sector listings"],
    example: "Before applying, confirm the deadline and eligibility on the official notice.",
  },
  {
    id: "photos-to-pdf", type: "TOOL", section: "Document tools", title: "Photos to PDF",
    path: "/tools/images-to-pdf",
    points: ["Combine JPG or PNG photos", "Reorder the pages", "Choose original size or A4"],
    example: "Put both sides of a document into one PDF before uploading.",
  },
  {
    id: "private-jobs", type: "JOBS", section: "Careers", title: "Browse Private Jobs",
    path: "/jobs/private",
    points: ["Explore private-sector job listings", "Open the listing for role details", "Verify the listing before applying"],
    example: "Compare roles with your experience and preferred location.",
  },
  {
    id: "exam-documents", type: "TOOL", section: "Exam tools", title: "Exam Photo & Signature",
    path: "/tools/docverse/exam-documents",
    points: ["Find photo and signature tools", "Check application document guides", "Review file specifications"],
    example: "Check the required dimensions before preparing a signature for an exam form.",
  },
  {
    id: "compress-image-20kb", type: "TOOL", section: "Exam tools", title: "Compress Image to 20 KB",
    path: "/tools/docverse/compress-image-20kb",
    points: ["Start with JPG, PNG or WebP", "Use the preset 20 KB target", "Download multiple results as a ZIP"],
    example: "If an exam portal caps signatures at 20 KB, check the output size before uploading.",
  },
  {
    id: "merge-pdf", type: "TOOL", section: "Document tools", title: "Merge PDF",
    path: "/tools/merge-pdf",
    points: ["Combine several PDFs into one", "Choose the file order", "Preview the merged document"],
    example: "Combine a cover letter and résumé into one PDF when a portal allows only one file.",
  },
  {
    id: "crop-image", type: "TOOL", section: "Image tools", title: "Crop Image",
    path: "/tools/docverse/crop-image",
    points: ["Choose a preset or custom ratio", "Drag and zoom to frame the subject", "Export as JPG, PNG or WebP"],
    example: "Choose 4:5 to prepare a portrait crop for a social media post.",
  },
  {
    id: "word-counter", type: "TOOL", section: "Writing tools", title: "Word & Character Counter",
    path: "/tools/docverse/word-counter",
    points: ["Count words, characters and sentences", "Estimate reading and speaking time", "Change text case"],
    example: "Paste your draft to check a 500-word assignment limit before submitting.",
  },
  {
    id: "split-pdf", type: "TOOL", section: "Document tools", title: "Split PDF",
    path: "/tools/split-pdf",
    points: ["Preview an unlocked PDF", "Choose a range of pages", "Download the extracted pages"],
    example: "Extract only pages 3 to 5 when an application asks for one section.",
  },
  {
    id: "heic-to-jpg", type: "TOOL", section: "Image tools", title: "HEIC to JPG",
    path: "/tools/docverse/heic-to-jpg",
    points: ["Convert iPhone HEIC photos to JPG", "Process locally in a supported browser", "Use JPG where HEIC is unsupported"],
    example: "On a supported browser, convert an iPhone photo before uploading to a JPG-only form.",
  },
  {
    id: "bulk-image-resizer", type: "TOOL", section: "Image tools", title: "Bulk Image Resizer",
    path: "/tools/docverse/bulk-image-resizer",
    points: ["Resize up to 15 images together", "Set dimensions in pixels or print units", "Download your resized images as a ZIP"],
    example: "Resize a set of product photos to the same pixel dimensions.",
  },
];

const TOOL_CATALOG = JSON.parse(fs.readFileSync(new URL("./meta-tool-spotlights.json", import.meta.url), "utf8"));
const featuredToolsByPath = new Map(FEATURED_SPOTLIGHTS.filter(item => item.type === "TOOL").map(item => [item.path, item]));
const toolSpotlights = TOOL_CATALOG.map(entry => {
  const featured = featuredToolsByPath.get(entry.path);
  if (featured) return { ...featured, module: entry.module };
  return {
    ...entry,
    id: `tool-${createHash("sha256").update(entry.path).digest("hex").slice(0, 16)}`,
    type: "TOOL",
  };
});
if (!toolSpotlights.length ||
    new Set(toolSpotlights.map(item => item.id)).size !== toolSpotlights.length ||
    new Set(toolSpotlights.map(item => item.path)).size !== toolSpotlights.length ||
    toolSpotlights.some(item => !item.module)) {
  throw new Error("The social tool catalog is empty, has duplicate entries or is missing module labels");
}
const SECTION_SPOTLIGHTS = [
  ...FEATURED_SPOTLIGHTS.flatMap(item => {
    if (item.type === "TOOL") return toolSpotlights.filter(tool => tool.path === item.path);
    return [{ ...item, module: item.type === "SCHEME" ? SOCIAL_MODULES.schemes : SOCIAL_MODULES.jobs }];
  }),
  ...toolSpotlights.filter(item => !featuredToolsByPath.has(item.path)).sort((a, b) => a.id.localeCompare(b.id)),
];

const TOOL_ACCENTS = {
  Business: "#f2c586", Daily: "#80e5da", Developer: "#b5caff", Documents: "#7dd3fc",
  Education: "#c5afff", Finance: "#89e6ac", Images: "#f4abd4", India: "#f6c989",
  SEO: "#9adbf0", "Travel & maps": "#93e5cf", Writing: "#c4b5fd",
};

function catalogToolSvg(item) {
  const isHindi = item.path.startsWith("/hi/");
  const accent = TOOL_ACCENTS[item.section] ?? "#80e5da";
  const font = "Noto Sans Devanagari, Noto Sans, DejaVu Sans, sans-serif";
  const description = wrapLines(item.description, 45, 5);
  const example = item.example ? wrapLines(item.example, 54, 4) : [];
  const descTop = example.length ? 590 : 768;
  const descriptionTop = descTop - (description.length - 1) * 22;
  const drawLines = (lines, x, y, size, step, fill) => lines.map((line, i) =>
    `<text x="${x}" y="${y + i * step}" fill="${fill}" font-family="${font}" font-size="${size}" font-weight="600">${xmlEscape(line)}</text>`
  ).join("");

  const useCase = example.length ? `
    <rect x="72" y="735" width="936" height="288" rx="28" fill="#111c32" stroke="${accent}" stroke-opacity=".52"/>
    ${drawLines([isHindi ? "उदाहरण" : "EXAMPLE"], 113, 792, 24, 0, accent)}
    ${drawLines(example, 113, 842, 27, 37, "#e2e8f0")}
  ` : "";
  const pathSize = Math.min(25, Math.floor(1320 / item.path.length));
  const label = isHindi ? "TOOLS / HINDI" : item.section.toUpperCase();
  return cardShell(label, item.title, `
    <rect x="72" y="405" width="936" height="${example.length ? 302 : 618}" rx="30" fill="#f8fafc" fill-opacity=".055" stroke="#fff" stroke-opacity=".17"/>
    <path d="M74 469v${example.length ? 168 : 465}" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
    ${drawLines([isHindi ? "इस टूल से क्या करें" : "WHAT YOU CAN DO"], 114, example.length ? 465 : 610, 24, 0, accent)}
    ${drawLines(description, 114, descriptionTop, 36, 45, "#f8fafc")}
    ${useCase}
    <rect x="72" y="1070" width="936" height="106" rx="24" fill="${accent}"/>
    ${drawLines([isHindi ? "टूल खोलें" : "OPEN ON CONTENTVERSE"], 110, 1111, 25, 0, "#0b1220")}
    ${drawLines([item.path], 110, 1148, pathSize, 0, "#15243c")}
    <path d="M933 1136l20-20m-16 0h16v16" fill="none" stroke="#0b1220" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  `, accent, { toolLayout: true, module: item.module });
}

function spotlightSvg(item) {
  if (item.description) return catalogToolSvg(item);
  const accent = { TOOL: "#80e5da", SCHEME: "#f6c989", JOBS: "#c4b5fd" }[item.type];
  const rows = item.points.map((point, index) => {
    const top = 348 + index * 143;
    const lines = wrapLines(point, 41, 2);
    return `<rect x="72" y="${top}" width="936" height="121" rx="24" fill="#f8fafc" fill-opacity=".055" stroke="#fff" stroke-opacity=".16"/>
      <rect x="96" y="${top + 34}" width="54" height="54" rx="16" fill="${accent}" fill-opacity=".16"/>
      <path d="M111 ${top + 61}l8 8 16-17" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      ${lines.map((line, i) => `<text x="180" y="${top + (lines.length === 1 ? 73 : 54) + i * 37}" fill="#f8fafc" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="36" font-weight="700">${xmlEscape(line)}</text>`).join("")}`;
  }).join("");
  const example = wrapLines(item.example, 48, 3).map((line, i) =>
    `<text x="112" y="${915 + i * 39}" fill="#e2e8f0" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="29">${xmlEscape(line)}</text>`
  ).join("");
  return cardShell(item.section, item.title, `<text x="72" y="315" fill="#b7c4d8" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="23" font-weight="700">WHAT YOU CAN DO</text>
    ${rows}
    <rect x="72" y="814" width="936" height="212" rx="26" fill="#111c32" stroke="${accent}" stroke-opacity=".65"/>
    <path d="M73 858v123" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
    <text x="112" y="868" fill="${accent}" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="24" font-weight="700">EXAMPLE</text>
    ${example}
    <rect x="72" y="1070" width="936" height="106" rx="24" fill="${accent}"/>
    <text x="110" y="1111" fill="#0b1220" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="25" font-weight="700">${item.type === "TOOL" ? "TRY THE TOOL" : "EXPLORE THE GUIDE"}</text>
    <text x="110" y="1148" fill="#15243c" font-family="Noto Sans, DejaVu Sans, sans-serif" font-size="24">${xmlEscape(item.path)}</text>
    <path d="M933 1136l20-20m-16 0h16v16" fill="none" stroke="#0b1220" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, accent, { module: item.module });
}

async function chooseDailyTool(dateKey, slot) {
  const prefix = `spotlight:${dateKey}:`;
  const slotPrefix = `${prefix}${slot}:`;
  const history = await prisma.metaPublishLog.findMany({
    where: { publishedBy: "cron-meta-social", contentType: "TOOL", contentId: { startsWith: "spotlight:" } },
    select: { contentId: true, createdAt: true, status: true },
    orderBy: { createdAt: "asc" },
  });
  const existing = history.find(row => row.contentId.startsWith(slotPrefix));
  if (existing) return toolSpotlights.find(tool => tool.id === existing.contentId.split(":").at(-1));
  const today = new Set(history.filter(row => row.contentId.startsWith(prefix)).map(row => row.contentId.split(":").at(-1)));
  const shared = new Map(history.filter(row => row.status === "SUCCESS")
    .map(row => [row.contentId.split(":").at(-1), row.createdAt.getTime()]));
  return toolSpotlights.filter(item => !today.has(item.id))
    .sort((a, b) => (shared.get(a.id) ?? 0) - (shared.get(b.id) ?? 0))[0];
}

async function choosePreviewTool(dateKey, slot, reservedTools) {
  const prefix = `spotlight:${dateKey}:`;
  const slotPrefix = `${prefix}${slot}:`;
  const history = await prisma.metaPublishLog.findMany({
    where: { publishedBy: "cron-meta-social", contentType: "TOOL", contentId: { startsWith: "spotlight:" } },
    select: { contentId: true, createdAt: true, status: true },
    orderBy: { createdAt: "asc" },
  });
  const existing = history.find(row => row.contentId.startsWith(slotPrefix));
  if (existing) return toolSpotlights.find(tool => tool.id === existing.contentId.split(":").at(-1));
  const today = new Set([
    ...history.filter(row => row.contentId.startsWith(prefix)).map(row => row.contentId.split(":").at(-1)),
    ...reservedTools,
  ]);
  const shared = new Map(history.filter(row => row.status === "SUCCESS")
    .map(row => [row.contentId.split(":").at(-1), row.createdAt.getTime()]));
  return toolSpotlights.filter(item => !today.has(item.id))
    .sort((a, b) => (shared.get(a.id) ?? 0) - (shared.get(b.id) ?? 0))[0];
}

async function pickSectionSpotlight(usage, now, slot, { preview = false, reservedTools = null } = {}) {
  const item = reservedTools
    ? await choosePreviewTool(now.dateKey, slot, reservedTools)
    : await chooseDailyTool(now.dateKey, slot);
  if (!item) return null;
  const id = `spotlight:${now.dateKey}:${slot}:${item.id}`;
  const status = await cardDone(id);
  if (!preview && !hasAvailablePlatform(status, usage)) return null;

  const svg = spotlightSvg(item);
  const paragraphs = item.points ? item.points.map(point => `• ${point}`) : [item.description];
  if (item.example) paragraphs.push(item.example);
  const isHindi = item.path.startsWith("/hi/");
  return {
    type: "card",
    contentType: item.type,
    id,
    title: item.title,
    svg,
    assetKey: item.type === "TOOL" ? toolCardKey(svg) : undefined,
    ...cardCaptions({
      title: item.title,
      paragraphs,
      facebookUrl: `${isHindi ? "कंटेंटवर्स पर खोलें" : "Open on ContentVerse"}: ${APP_URL}${item.path}`,
      instagramLead: isHindi
        ? `कंटेंटवर्स के बायो लिंक से ${item.title} खोलें।`
        : `Find ${item.title} via the link in bio. Tool page: ${APP_URL}${item.path}`,
    }),
    ...status,
  };
}

async function publishCard(integration, card, fbDone, igDone) {
  const key = card.assetKey ?? `${card.id.replace(/[^a-zA-Z0-9_-]+/g, "-")}-${toolCardKey(card.svg).slice(5)}`;
  const prepared = card.preRenderedMedia?.cover ?? await renderCardJpeg(card.svg, key, { reuse: true });
  const reel = card.preRenderedMedia?.reel ?? (card.asReel ? await generateMotionReelMp4(prepared.url, key) : null);
  const results = [];

  if (!fbDone) {
    try {
      let data;
      if (reel) {
        try {
          data = await graph(
            `/${integration.pageId}/videos`,
            {
              access_token: integration.pageAccessToken,
              file_url: reel.url,
              description: card.facebook,
            },
            "POST"
          );
        } catch {
          data = await graph(
            `/${integration.pageId}/photos`,
            {
              access_token: integration.pageAccessToken,
              url: prepared.url,
              caption: card.facebook,
            },
            "POST"
          );
        }
      } else {
        data = await graph(
          `/${integration.pageId}/photos`,
          {
            access_token: integration.pageAccessToken,
            url: prepared.url,
            caption: card.facebook,
          },
          "POST"
        );
      }
      const postId = data.post_id || data.id;
      await writeLog({
        contentType: card.contentType,
        contentId: card.id,
        platform: "FACEBOOK",
        externalId: postId,
        permalink: `https://www.facebook.com/${postId}`,
        status: "SUCCESS",
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "facebook", success: true });
    } catch (err) {
      const error = err instanceof Error ? err.message : "Facebook publish failed";
      await writeLog({
        contentType: card.contentType,
        contentId: card.id,
        platform: "FACEBOOK",
        status: "FAILED",
        error,
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "facebook", success: false, error });
    }
  }

  if (!igDone) {
    try {
      if (!integration.igUserId) throw new Error("Instagram account is not linked");
      let container;
      if (reel) {
        try {
          container = await graph(
            `/${integration.igUserId}/media`,
            {
              access_token: integration.pageAccessToken,
              media_type: "REELS",
              video_url: reel.url,
              cover_url: prepared.url,
              share_to_feed: "true",
              caption: card.instagram,
            },
            "POST"
          );
          await waitForContainer(container.id, integration.pageAccessToken, 45);
        } catch {
          container = await graph(
            `/${integration.igUserId}/media`,
            {
              access_token: integration.pageAccessToken,
              image_url: prepared.url,
              caption: card.instagram,
            },
            "POST"
          );
          await waitForContainer(container.id, integration.pageAccessToken, 15);
        }
      } else {
        container = await graph(
          `/${integration.igUserId}/media`,
          {
            access_token: integration.pageAccessToken,
            image_url: prepared.url,
            caption: card.instagram,
          },
          "POST"
        );
        await waitForContainer(container.id, integration.pageAccessToken, 15);
      }
      const published = await graph(
        `/${integration.igUserId}/media_publish`,
        {
          access_token: integration.pageAccessToken,
          creation_id: container.id,
        },
        "POST"
      );
      let permalink = `https://www.instagram.com/p/${published.id}/`;
      try {
        const media = await graph(`/${published.id}`, {
          access_token: integration.pageAccessToken,
          fields: "permalink",
        });
        if (media.permalink) permalink = media.permalink;
      } catch {
        // Keep the fallback permalink if Meta does not return one.
      }
      await writeLog({
        contentType: card.contentType,
        contentId: card.id,
        platform: "INSTAGRAM",
        externalId: published.id,
        permalink,
        status: "SUCCESS",
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "instagram", success: true, permalink });
    } catch (err) {
      const error = err instanceof Error ? err.message : "Instagram publish failed";
      await writeLog({
        contentType: card.contentType,
        contentId: card.id,
        platform: "INSTAGRAM",
        status: "FAILED",
        error,
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "instagram", success: false, error });
    }
  }

  return { prepared, results };
}

async function previewCards() {
  const now = istParts();
  const items = await loadBriefItems("morning");
  const phase = minutesNow(now) >= 16 * 60 ? "close" : "open";
  const hub = await loadMarketSnapshot(phase).catch(() => null);
  const matches = await loadUpcomingCricketMatches();
  const match = matches
    .filter((item) => item.start.getTime() >= Date.now() - 40 * 60000)
    .sort((a, b) => a.start - b.start)[0];
  const written = [];
  if (items.length >= BRIEF_MINIMUM) {
    written.push(await renderCardJpeg(briefingSvg(items, now.label), "preview-briefing-roundup"));
  }
  if (hub?.nifty?.price) {
    written.push(await renderCardJpeg(marketSvg(phase, hub, now.label), "preview-market"));
  }
  if (match) {
    written.push(
      await renderCardJpeg(
        cricketSvg(
          {
            team1: match.team1,
            team2: match.team2,
            series: match.series,
            venue: match.venue,
            whenLabel: `${istClock(match.start)} IST`,
            statusLabel: "Starts soon",
          },
          now.label
        ),
        "preview-cricket"
      )
    );
  }
  log("preview cards", {
    briefingItems: items.map((item) => item.hub),
    match: match ? `${match.team1} vs ${match.team2}` : null,
    files: written.map((file) => file.url),
  });
}

const DAILY_TOOL_MINUTES = [6 * 60 + 20, 8 * 60 + 20, 11 * 60 + 20, 13 * 60 + 20, 16 * 60 + 20, 20 * 60 + 20];
const DAILY_HEADLINES = [
  { phase: "morning", start: 8 * 60 + 40 },
  { phase: "evening", start: 18 * 60 + 40 },
];

async function pickHeadlinesCard(slot, now, usage, { preview = false } = {}) {
  const id = `headlines:${now.dateKey}:${slot.phase}`;
  const status = await cardDone(id);
  if (!preview && !hasAvailablePlatform(status, usage)) return null;
  const saved = await readBriefing(`headlines-${slot.phase}`, now.dateKey);
  const items = saved ?? (await loadBriefItems(slot.phase)).slice(0, 5);
  if (!items.length) return null;
  const title = slot.phase === "morning" ? "Morning headlines" : "Evening headlines";
  return {
    type: "card", contentType: "HEADLINES", id, title,
    svg: briefingSvg(items, now.label, slot.phase, title),
    briefingDraft: saved ? null : { phase: `headlines-${slot.phase}`, dateKey: now.dateKey, items },
    ...cardCaptions({
      title,
      paragraphs: items.map(item => `${briefSnippet(item.title, 112)} — ${briefSnippet(item.summary, 90)}`),
      facebookUrl: items.map(item => `${item.title}: ${APP_URL}${item.href ?? `/blog/${encodeURIComponent(item.slug)}`}`).join("\n"),
      instagramLead: "Find these headlines through the ContentVerse link in bio",
    }),
    ...status,
  };
}

async function pickFixedExtra(now, usage) {
  const minute = minutesNow(now);
  const headline = DAILY_HEADLINES.find(slot => minute >= slot.start && minute < slot.start + 40);
  if (headline) {
    const card = await pickHeadlinesCard(headline, now, usage);
    if (card) return card;
  }
  const toolSlot = DAILY_TOOL_MINUTES.findIndex(start => minute >= start && minute < start + 40);
  return toolSlot < 0 ? null : pickSectionSpotlight(usage, now, toolSlot);
}

async function pickHourlyNews(now, usage) {
  const since = new Date(`${now.dateKey}T${String(now.hour).padStart(2, "0")}:00:00+05:30`);
  const rows = await prisma.metaPublishLog.findMany({
    where: { publishedBy: "cron-meta-social", status: "SUCCESS", contentType: "BLOG", createdAt: { gte: since } },
    select: { platform: true, contentId: true },
    orderBy: { createdAt: "asc" },
  });
  if (rows.length) {
    const facebook = rows.some(row => row.platform === "FACEBOOK");
    const instagram = rows.some(row => row.platform === "INSTAGRAM");
    if (facebook && instagram) return null;
    return pickIncompleteNews(usage, rows[0].contentId);
  }
  const last = usage.lastNewsAt;
  if (last && Date.now() - last.getTime() < NEWS_GAP_MINUTES * 60000) return null;
  return pickNewsArticle(usage);
}

const NEWS_POST_FIELDS = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  content: true,
  coverImage: true,
  ogImage: true,
  isPaid: true,
  isPremium: true,
  publishedAt: true,
  category: { select: { name: true, slug: true } },
};

async function pickIncompleteNews(usage, contentId) {
  const now = Date.now();
  const ready = {
    FACEBOOK: now - Number(usage.lastFacebookAt) >= NEWS_GAP_MINUTES * 60000,
    INSTAGRAM: usage.instagram < IG_API_DAILY_CAP && now - Number(usage.lastInstagramAt) >= NEWS_GAP_MINUTES * 60000,
  };
  if (!ready.FACEBOOK && !ready.INSTAGRAM) return null;
  const rows = await prisma.metaPublishLog.findMany({
    where: { publishedBy: "cron-meta-social", contentType: "BLOG", createdAt: { gte: new Date(now - 24 * 3600000) } },
    select: { contentId: true, status: true, platform: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  const successful = new Map();
  const recentFailures = new Set();
  for (const row of rows) {
    if (row.status === "SUCCESS") {
      if (!successful.has(row.contentId)) successful.set(row.contentId, new Set());
      successful.get(row.contentId).add(row.platform);
    } else if (now - row.createdAt.getTime() < NEWS_GAP_MINUTES * 60000) {
      recentFailures.add(`${row.contentId}:${row.platform}`);
    }
  }
  for (const [id, platforms] of successful) {
    if (platforms.size !== 1 || (contentId && id !== contentId)) continue;
    const missing = platforms.has("FACEBOOK") ? "INSTAGRAM" : "FACEBOOK";
    if (!ready[missing] || recentFailures.has(`${id}:${missing}`) || await alreadySucceeded(id, missing)) continue;
    const blog = await prisma.blog.findFirst({
      where: { id, status: "PUBLISHED", isPaid: false, isPremium: false, publishedAt: { gte: new Date(now - LOOKBACK_HOURS * 3600000), lte: new Date(now) } },
      select: NEWS_POST_FIELDS,
    });
    if (!blog || blogSkipReason(blog, new Set(), false)) continue;
    return { type: "blog", item: blog, fbDone: missing !== "FACEBOOK", igDone: missing !== "INSTAGRAM" };
  }
  return null;
}

async function pickNewsArticle(usage, reservedIds = null) {
  const since = new Date(Date.now() - LOOKBACK_HOURS * 3600000);
  const [usedTitles, horoscopeUsed] = await Promise.all([recentTitleKeys(), horoscopePostedToday()]);
  const blogs = await prisma.blog.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: { gte: since, lte: new Date() },
      isPaid: false,
      isPremium: false,
    },
    orderBy: [{ isFeatured: "desc" }, { views: "desc" }, { publishedAt: "desc" }],
    take: 80,
    select: NEWS_POST_FIELDS,
  });

  for (const blog of blogs) {
    if (reservedIds?.has(blog.id)) continue;
    const fbDone = await alreadySucceeded(blog.id, "FACEBOOK");
    const igDone = await alreadySucceeded(blog.id, "INSTAGRAM");
    if (!hasAvailablePlatform({ fbDone, igDone }, usage)) continue;
    const reason = blogSkipReason(blog, fbDone || igDone ? new Set() : usedTitles, fbDone || igDone ? false : horoscopeUsed);
    if (reason) {
      log("skip blog", { id: blog.id, reason, title: blog.title.slice(0, 80) });
      continue;
    }
    return { type: "blog", item: blog, fbDone, igDone };
  }

  return null;
}

async function publishBlog(integration, blog, fbDone, igDone) {
  const link = `${APP_URL}/blog/${blog.slug}`;
  const original = blog.ogImage || blog.coverImage;
  const module = editorialModule(blog.category?.slug);
  const sourceImage = isGenericCover(original) ? null : publicUrl(original);
  let prepared = sourceImage ? await prepareJpeg(sourceImage, `blog-${blog.id}`, module, { headline: blog.title, kicker: blog.category?.name || module.label }).catch(() => null) : null;
  const usesOriginal = Boolean(prepared);
  if (!prepared) {
    const headline = wrapLines(blog.title, 28, 3).map((line, index) =>
      `<text x="110" y="${477 + index * 68}" fill="#f8fafc" font-size="46" font-weight="700">${xmlEscape(line)}</text>`
    ).join("");
    const summary = wrapLines(cleanSummary(blog.title, blog.excerpt, blog.content), 50, 5).map((line, index) =>
      `<text x="110" y="${777 + index * 42}" fill="#d6e2f2" font-size="28">${xmlEscape(line)}</text>`
    ).join("");
    const svg = cardShell(blog.category?.name ?? "ContentVerse coverage", "News update", `
      <rect x="72" y="340" width="936" height="765" rx="30" fill="#161f32"/>
      <g font-family="Noto Sans, Noto Sans Devanagari, sans-serif">${headline}${summary}</g>
      <text x="110" y="1060" fill="#9bd9ff" font-size="24" font-weight="700">READ THE FULL STORY ON CONTENTVERSE</text>`, "#9bd9ff", { module });
    prepared = await renderCardJpeg(svg, `news-${blog.id}-${toolCardKey(svg).slice(5)}`, { reuse: true });
  }
  const facebookMessage = buildCaption({
    title: blog.title,
    excerpt: blog.excerpt,
    content: blog.content,
    footer: `Read the full article: ${link}\n\n${BRAND_HASHTAGS}`,
    limit: FB_CAPTION_LIMIT,
    stripLinkUrls: false,
  });
  const instagramCaption = buildCaption({
    title: blog.title,
    excerpt: blog.excerpt,
    content: blog.content,
    footer: `Full article: link in bio\n${APP_URL}\n\n${BRAND_HASHTAGS}`,
    limit: IG_CAPTION_LIMIT,
    stripLinkUrls: true,
  });
  const aiGenerated = usesOriginal && looksLikeAiImage(original);
  const reel = usesOriginal ? await generateMotionReelMp4(prepared.url, `blog-${blog.id}`) : null;
  const results = [];

  if (!fbDone) {
    try {
      let data;
      if (reel) {
        try {
          data = await graph(
            `/${integration.pageId}/videos`,
            {
              access_token: integration.pageAccessToken,
              file_url: reel.url,
              description: facebookMessage,
            },
            "POST"
          );
        } catch {
          data = await graph(
            `/${integration.pageId}/photos`,
            {
              access_token: integration.pageAccessToken,
              url: prepared.url,
              caption: facebookMessage,
            },
            "POST"
          );
        }
      } else {
        data = await graph(
          `/${integration.pageId}/photos`,
          {
            access_token: integration.pageAccessToken,
            url: prepared.url,
            caption: facebookMessage,
          },
          "POST"
        );
      }
      const postId = data.post_id || data.id;
      const permalink = `https://www.facebook.com/${postId}`;
      await writeLog({
        contentType: "BLOG",
        contentId: blog.id,
        platform: "FACEBOOK",
        externalId: postId,
        permalink,
        status: "SUCCESS",
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "facebook", success: true, permalink });
    } catch (err) {
      const error = err instanceof Error ? err.message : "Facebook publish failed";
      await writeLog({
        contentType: "BLOG",
        contentId: blog.id,
        platform: "FACEBOOK",
        status: "FAILED",
        error,
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "facebook", success: false, error });
    }
  }

  if (!igDone) {
    try {
      if (!integration.igUserId) {
        throw new Error("Instagram account is not linked");
      }
      let container;
      if (reel) {
        try {
          const reelParams = {
            access_token: integration.pageAccessToken,
            media_type: "REELS",
            video_url: reel.url,
            cover_url: prepared.url,
            share_to_feed: "true",
            caption: instagramCaption,
          };
          if (aiGenerated) reelParams.is_ai_generated = "true";
          container = await graph(`/${integration.igUserId}/media`, reelParams, "POST");
          await waitForContainer(container.id, integration.pageAccessToken, 45);
        } catch {
          const containerParams = {
            access_token: integration.pageAccessToken,
            image_url: prepared.url,
            caption: instagramCaption,
          };
          if (aiGenerated) containerParams.is_ai_generated = "true";
          container = await graph(`/${integration.igUserId}/media`, containerParams, "POST");
          await waitForContainer(container.id, integration.pageAccessToken, 15);
        }
      } else {
        const containerParams = {
          access_token: integration.pageAccessToken,
          image_url: prepared.url,
          caption: instagramCaption,
        };
        if (aiGenerated) containerParams.is_ai_generated = "true";
        container = await graph(`/${integration.igUserId}/media`, containerParams, "POST");
        await waitForContainer(container.id, integration.pageAccessToken, 15);
      }
      const published = await graph(
        `/${integration.igUserId}/media_publish`,
        {
          access_token: integration.pageAccessToken,
          creation_id: container.id,
        },
        "POST"
      );
      let permalink = `https://www.instagram.com/p/${published.id}/`;
      try {
        const media = await graph(`/${published.id}`, {
          access_token: integration.pageAccessToken,
          fields: "permalink",
        });
        if (media.permalink) permalink = media.permalink;
      } catch {
        // Keep the fallback permalink if Meta does not return one.
      }
      await writeLog({
        contentType: "BLOG",
        contentId: blog.id,
        platform: "INSTAGRAM",
        externalId: published.id,
        permalink,
        status: "SUCCESS",
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "instagram", success: true, permalink });
    } catch (err) {
      const error = err instanceof Error ? err.message : "Instagram publish failed";
      await writeLog({
        contentType: "BLOG",
        contentId: blog.id,
        platform: "INSTAGRAM",
        status: "FAILED",
        error,
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "instagram", success: false, error });
    }
  }

  return { prepared, results };
}

async function publishReel(integration, reel, fbDone, igDone) {
  const link = `${APP_URL}/reels/${reel.id}`;
  const thumb = publicUrl(
    reel.thumbnailUrl || (reel.mediaType === "IMAGE" ? reel.mediaUrl : null)
  );
  const prepared = await prepareJpeg(thumb, `reel-${reel.id}`, SOCIAL_MODULES.reels);
  const facebookMessage = buildCaption({
    title: "",
    excerpt: reel.caption,
    content: reel.caption,
    footer: `Watch on ContentVerse: ${link}\n\n${BRAND_HASHTAGS}`,
    limit: FB_CAPTION_LIMIT,
    stripLinkUrls: false,
  });
  const instagramCaption = buildCaption({
    title: "",
    excerpt: reel.caption,
    content: reel.caption,
    footer: `Watch more: link in bio\n${APP_URL}\n\n${BRAND_HASHTAGS}`,
    limit: IG_CAPTION_LIMIT,
    stripLinkUrls: true,
  });
  const results = [];

  if (!fbDone) {
    try {
      const data = await graph(
        `/${integration.pageId}/photos`,
        {
          access_token: integration.pageAccessToken,
          url: prepared.url,
          caption: facebookMessage,
        },
        "POST"
      );
      const postId = data.post_id || data.id;
      const permalink = `https://www.facebook.com/${postId}`;
      await writeLog({
        contentType: "REEL",
        contentId: reel.id,
        platform: "FACEBOOK",
        externalId: postId,
        permalink,
        status: "SUCCESS",
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "facebook", success: true, permalink });
    } catch (err) {
      const error = err instanceof Error ? err.message : "Facebook publish failed";
      await writeLog({
        contentType: "REEL",
        contentId: reel.id,
        platform: "FACEBOOK",
        status: "FAILED",
        error,
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "facebook", success: false, error });
    }
  }

  if (!igDone) {
    try {
      if (!integration.igUserId) throw new Error("Instagram account is not linked");
      let published;
      if (reel.mediaType === "VIDEO") {
        const container = await graph(
          `/${integration.igUserId}/media`,
          {
            access_token: integration.pageAccessToken,
            media_type: "REELS",
            video_url: publicUrl(reel.mediaUrl),
            caption: instagramCaption,
            cover_url: prepared.url,
          },
          "POST"
        );
        await waitForContainer(container.id, integration.pageAccessToken, 45);
        published = await graph(
          `/${integration.igUserId}/media_publish`,
          {
            access_token: integration.pageAccessToken,
            creation_id: container.id,
          },
          "POST"
        );
      } else {
        const container = await graph(
          `/${integration.igUserId}/media`,
          {
            access_token: integration.pageAccessToken,
            image_url: prepared.url,
            caption: instagramCaption,
          },
          "POST"
        );
        await waitForContainer(container.id, integration.pageAccessToken, 15);
        published = await graph(
          `/${integration.igUserId}/media_publish`,
          {
            access_token: integration.pageAccessToken,
            creation_id: container.id,
          },
          "POST"
        );
      }
      let permalink =
        reel.mediaType === "VIDEO"
          ? `https://www.instagram.com/reel/${published.id}/`
          : `https://www.instagram.com/p/${published.id}/`;
      try {
        const media = await graph(`/${published.id}`, {
          access_token: integration.pageAccessToken,
          fields: "permalink",
        });
        if (media.permalink) permalink = media.permalink;
      } catch {
        // Keep fallback permalink.
      }
      await writeLog({
        contentType: "REEL",
        contentId: reel.id,
        platform: "INSTAGRAM",
        externalId: published.id,
        permalink,
        status: "SUCCESS",
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "instagram", success: true, permalink });
    } catch (err) {
      const error = err instanceof Error ? err.message : "Instagram publish failed";
      await writeLog({
        contentType: "REEL",
        contentId: reel.id,
        platform: "INSTAGRAM",
        status: "FAILED",
        error,
        publishedBy: "cron-meta-social",
      });
      results.push({ platform: "instagram", success: false, error });
    }
  }

  return { prepared, results };
}

function metaAppCreds() {
  const appId = process.env.META_APP_ID?.trim() || "";
  const appSecret = process.env.META_APP_SECRET?.trim() || "";
  return { appId, appSecret, ready: Boolean(appId && appSecret) };
}

async function debugMetaToken(token) {
  const { appId, appSecret, ready } = metaAppCreds();
  const accessToken = ready ? `${appId}|${appSecret}` : token;
  const data = await graph("/debug_token", {
    input_token: token,
    access_token: accessToken,
  });
  return data.data || {};
}

async function exchangeLongLivedToken(token) {
  const { appId, appSecret, ready } = metaAppCreds();
  if (!ready) throw new Error("META_APP_ID and META_APP_SECRET are required to refresh the Meta token");
  const data = await graph("/oauth/access_token", {
    grant_type: "fb_exchange_token",
    client_id: appId,
    client_secret: appSecret,
    fb_exchange_token: token,
  });
  if (!data.access_token) throw new Error("Meta did not return a refreshed token");
  return data;
}

function tokenExpiryMs(info) {
  return Number(info?.expires_at || 0) * 1000;
}

function tokenIsValid(info) {
  const expiry = tokenExpiryMs(info);
  return info?.is_valid === true && Number.isFinite(expiry) && (expiry === 0 || expiry > Date.now());
}

async function refreshMetaIntegration(integration, { checkOnly = false } = {}) {
  const { ready } = metaAppCreds();
  if (!ready) throw new Error("Meta token check requires the app credentials.");

  const pageInfo = await debugMetaToken(integration.pageAccessToken);
  const pageExpires = tokenExpiryMs(pageInfo);
  const pageValid = tokenIsValid(pageInfo)
    && (!pageInfo.type || pageInfo.type === "PAGE")
    && (!pageInfo.profile_id || pageInfo.profile_id === integration.pageId);
  let userToken = integration.userAccessToken;
  const userInfo = userToken ? await debugMetaToken(userToken) : null;
  const userValid = tokenIsValid(userInfo) && (!userInfo.type || userInfo.type === "USER");
  const userExpires = tokenExpiryMs(userInfo);
  const userNearExpiry = userValid && userExpires !== 0 && userExpires <= Date.now() + 10 * 86400000;
  const pageFresh = pageValid && (pageExpires === 0 || pageExpires > Date.now() + 2 * 86400000);

  if (!userValid) {
    if (!pageValid) {
      throw new Error("Reconnect the ContentVerse Page in Admin → Meta Publishing. The Page token is invalid and there is no valid User token.");
    }
    if (!pageFresh || userToken) log("Meta reconnect recommended", { reason: "no-valid-user-token" });
    return integration;
  }

  if (pageFresh && !userNearExpiry) return integration;
  if (checkOnly) {
    log("Meta refresh due", { pageValid, userNearExpiry });
    return integration;
  }

  if (userNearExpiry) {
    try {
      const refreshed = await exchangeLongLivedToken(userToken);
      const refreshedInfo = await debugMetaToken(refreshed.access_token);
      if (tokenIsValid(refreshedInfo) && (!refreshedInfo.type || refreshedInfo.type === "USER")
        && (!userInfo.user_id || refreshedInfo.user_id === userInfo.user_id)) {
        userToken = refreshed.access_token;
      }
    } catch {
      log("Meta user token exchange unavailable; checking the existing valid User token");
    }
  }

  let cursor;
  let page;
  for (let attempt = 0; attempt < 10; attempt++) {
    const pages = await graph("/me/accounts", {
      access_token: userToken,
      fields: "id,name,access_token,instagram_business_account",
      ...(cursor ? { after: cursor } : {}),
    });
    page = (pages.data || []).find(item => item.id === integration.pageId);
    if (page || !pages.paging?.next || !pages.paging?.cursors?.after) break;
    cursor = pages.paging.cursors.after;
  }
  if (!page?.access_token) {
    throw new Error("Reconnect the ContentVerse Page in Admin → Meta Publishing. The configured Facebook Page was not returned.");
  }
  const linkedInstagram = page.instagram_business_account?.id ?? null;
  if (linkedInstagram !== (integration.igUserId ?? null)) {
    throw new Error("Reconnect the ContentVerse Page in Admin → Meta Publishing. The linked Instagram account changed.");
  }

  const nextPageInfo = await debugMetaToken(page.access_token);
  const nextUserInfo = userToken === integration.userAccessToken ? userInfo : await debugMetaToken(userToken);
  if (!tokenIsValid(nextPageInfo) || (nextPageInfo.type && nextPageInfo.type !== "PAGE")
    || (nextPageInfo.profile_id && nextPageInfo.profile_id !== integration.pageId)
    || !tokenIsValid(nextUserInfo)) {
    throw new Error("Meta did not return a valid token for the configured Page.");
  }
  if (page.access_token === integration.pageAccessToken && userToken === integration.userAccessToken) return integration;

  const updated = {
    ...integration,
    pageAccessToken: page.access_token,
    userAccessToken: userToken,
    tokenExpiresAt: tokenExpiryMs(nextPageInfo) ? new Date(tokenExpiryMs(nextPageInfo)).toISOString() : null,
    userTokenExpiresAt: tokenExpiryMs(nextUserInfo) ? new Date(tokenExpiryMs(nextUserInfo)).toISOString() : null,
    refreshedAt: new Date().toISOString(),
  };
  const { count } = await prisma.siteSetting.updateMany({
    where: { key: "meta.integration", valueJson: { equals: integration } },
    data: { valueJson: updated },
  });
  if (!count) throw new Error("Meta connection changed during refresh. Retry with the current connection.");
  log("meta token refreshed", { pageExpiresAt: updated.tokenExpiresAt, userExpiresAt: updated.userTokenExpiresAt });
  return updated;
}

async function prepareToolCards() {
  await fs.promises.mkdir(UPLOAD_DIR, { recursive: true });
  let reused = 0;
  let bytes = 0;
  for (const item of toolSpotlights) {
    const svg = spotlightSvg(item);
    const result = await renderCardJpeg(svg, toolCardKey(svg), { reuse: true, verify: true });
    reused += Number(result.reused);
    bytes += result.bytes;
  }
  log("tool cards ready", { total: toolSpotlights.length, generated: toolSpotlights.length - reused, reused, bytes });
}

async function previewNewsCards() {
  const now = istParts();
  const [items, evening, queued] = await Promise.all([
    loadBriefItems("morning"), loadBriefItems("evening"), getTrendDraft(now.dateKey),
  ]);
  const story = queued?.story ?? await chooseTrendingStory();
  const files = [];
  if (items.length >= BRIEF_MINIMUM) {
    files.push((await renderCardJpeg(briefingSvg(items, now.label), "preview-briefing-roundup")).url);
  }
  if (evening.length >= BRIEF_MINIMUM) {
    files.push((await renderCardJpeg(briefingSvg(evening, now.label, "evening"), "preview-briefing-evening")).url);
  }
  if (story) {
    const card = buildTrendingCard(story, now, {});
    files.push((await renderCardJpeg(card.svg, "preview-trending")).url);
    log("trending preview copy", { title: card.title, facebook: card.facebook, instagram: card.instagram });
  }
  log("news card previews", { files, morning: items.map(item => item.title), evening: evening.map(item => item.title) });
}

function isInPostingWindow(now) {
  return minutesNow(now) >= POSTING_START_MINUTE;
}

async function loadPublisherIntegration() {
  const setting = await prisma.siteSetting.findUnique({
    where: { key: "meta.integration" },
  });
  const saved = setting?.valueJson;
  if (!saved?.pageId || !saved?.pageAccessToken) throw new Error("Meta Page is not connected");
  return refreshMetaIntegration(saved, { checkOnly: DRY_RUN });
}

async function latestNewsContentIdForHour(now, hour) {
  const state = await readScheduleState(now.dateKey);
  if (state[`news:${hour}`]?.contentId) return state[`news:${hour}`].contentId;
  const since = new Date(`${now.dateKey}T00:00:00+05:30`);
  const rows = await prisma.metaPublishLog.findMany({
    where: { contentType: "BLOG", createdAt: { gte: since } },
    select: { contentId: true, status: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  const firstHour = new Map();
  for (const row of rows) {
    if (!firstHour.has(row.contentId)) firstHour.set(row.contentId, istParts(row.createdAt).hour);
  }
  const matches = rows.filter((row) => firstHour.get(row.contentId) === hour);
  return matches.find((row) => row.status === "SUCCESS")?.contentId || matches.at(-1)?.contentId || null;
}

async function pickForcedNews(now, usage, hour, { preview = false, reservedIds = null } = {}) {
  const existingId = await latestNewsContentIdForHour(now, hour);
  if (existingId) {
    const fbDone = await alreadySucceeded(existingId, "FACEBOOK");
    const igDone = await alreadySucceeded(existingId, "INSTAGRAM");
    if (!preview && fbDone && igDone) return { done: true, id: existingId };
    const blog = await prisma.blog.findFirst({
      where: { id: existingId, status: "PUBLISHED", isPaid: false, isPremium: false },
      select: NEWS_POST_FIELDS,
    });
    if (blog) return { type: "blog", item: blog, fbDone, igDone };
  }
  const picked = await pickNewsArticle(usage, reservedIds);
  return picked;
}

async function pickForcedSlot(slotId, now, usage) {
  if (slotId.startsWith("news:")) return pickForcedNews(now, usage, Number(slotId.slice(5)));
  if (slotId.startsWith("tool:")) {
    const slot = Number(slotId.slice(5));
    const item = await chooseDailyTool(now.dateKey, slot);
    if (item) {
      const id = `spotlight:${now.dateKey}:${slot}:${item.id}`;
      if ((await cardDone(id)).done) return { done: true, id };
    }
    return pickSectionSpotlight(usage, now, slot);
  }
  if (slotId === "headlines:morning" || slotId === "headlines:evening") {
    const phase = slotId.endsWith("evening") ? "evening" : "morning";
    const id = `headlines:${now.dateKey}:${phase}`;
    if ((await cardDone(id)).done) return { done: true, id };
    return pickHeadlinesCard({ phase }, now, usage);
  }
  if (slotId === "briefing:morning" || slotId === "briefing:evening") {
    const phase = slotId.endsWith("evening") ? "evening" : "morning";
    const id = `briefing${phase === "evening" ? "-evening" : ""}:${now.dateKey}`;
    if ((await cardDone(id)).done) return { done: true, id };
    return pickBriefingCard(phase, now, usage);
  }
  if (slotId === "market:open" || slotId === "market:close") {
    if (!isWeekdayIst(now)) return null;
    const phase = slotId.endsWith("close") ? "close" : "open";
    const id = `${phase === "open" ? "market-open" : "market-close"}:${now.dateKey}`;
    const status = await cardDone(id);
    if (status.done) return { done: true, id };
    const hub = await loadMarketSnapshot(phase);
    if (!hub) return null;
    return marketCard(phase, id, hub, now, status);
  }
  if (slotId === "cartoon:daily") {
    const id = `cartoon-daily:${now.dateKey}`;
    const status = await cardDone(id);
    if (status.done) return { done: true, id };
    return buildCartoonCard(id, now, status);
  }
  if (slotId === "gold:daily") {
    const id = `gold-daily:${now.dateKey}`;
    const status = await cardDone(id);
    if (status.done) return { done: true, id };
    return buildGoldRateCard(id, now, status);
  }
  return null;
}

async function publishRequestedSlot(slotId) {
  try {
    if (!SCHEDULE_SLOT_RE.test(slotId || "")) {
      emitScheduleResult({ ok: false, error: "Unknown schedule slot" });
      throw new Error("Unknown schedule slot");
    }
    const now = istParts();
    if (!isInPostingWindow(now)) {
      const payload = { ok: false, slotId, error: "Outside posting window 05:00–24:00 IST" };
      emitScheduleResult(payload);
      log(payload.error);
      return;
    }

    const usage = await countsSince(24);
    const candidate = await pickForcedSlot(slotId, now, usage);
    if (candidate?.done) {
      const payload = { ok: true, slotId, alreadyPosted: true, contentId: candidate.id };
      emitScheduleResult(payload);
      log("schedule slot already posted", payload);
      return;
    }
    if (!candidate) {
      const payload = { ok: false, slotId, error: "No eligible public item for this slot" };
      emitScheduleResult(payload);
      log("no eligible public item", { slotId });
      process.exitCode = 1;
      return;
    }

    const preview = candidate.type === "blog"
      ? { type: "blog", id: candidate.item.id, title: candidate.item.title }
      : { type: "card", id: candidate.id, title: candidate.title, contentType: candidate.contentType };

    if (DRY_RUN) {
      emitScheduleResult({ ok: true, slotId, dryRun: true, ...preview });
      log("dry-run candidate", preview);
      return;
    }

    const integration = await loadPublisherIntegration();
    const fbDone = Boolean(candidate.fbDone);
    const igDone = Boolean(candidate.igDone) || usage.instagram >= IG_API_DAILY_CAP;
    if (fbDone && igDone) {
      const payload = { ok: true, slotId, alreadyPosted: true, ...preview };
      emitScheduleResult(payload);
      return;
    }

    if (candidate.briefingDraft) {
      const { phase, dateKey, items, replace } = candidate.briefingDraft;
      await saveCardState(briefingPath(phase, dateKey), items, replace);
    }

    log("publishing requested slot", { slotId, ...preview });
    const outcome = candidate.type === "blog"
      ? await publishBlog(integration, candidate.item, fbDone, igDone)
      : await publishCard(integration, candidate, fbDone, igDone);
    const results = outcome.results ?? [];
    const error = results.find((row) => !row.success)?.error;
    await recordScheduleResult(slotId, {
      contentId: candidate.type === "blog" ? candidate.item.id : candidate.id,
      contentType: candidate.type === "blog" ? "BLOG" : candidate.contentType,
      title: candidate.type === "blog" ? candidate.item.title : candidate.title,
      facebook: platformResult(fbDone, results, "facebook"),
      instagram: platformResult(igDone, results, "instagram"),
      error: error || null,
    });
    await recordScheduleRun(error || null);
    const payload = {
      ok: results.some((row) => row.success) || (fbDone && igDone),
      slotId,
      ...preview,
      results,
      error: error || null,
    };
    emitScheduleResult(payload);
    log("publish finished", { image: outcome.prepared.url, results });
    if (!payload.ok) process.exitCode = 1;
  } catch (err) {
    const error = err instanceof Error ? err.message : "Manual publish failed";
    await recordScheduleRun(error).catch(() => {});
    emitScheduleResult({ ok: false, slotId, error });
    throw err;
  }
}

function todayPreviewSlotIds(now) {
  const ids = [];
  for (let hour = 5; hour <= 23; hour += 1) ids.push(`news:${hour}`);
  for (let slot = 0; slot < 6; slot += 1) ids.push(`tool:${slot}`);
  ids.push("headlines:morning", "headlines:evening", "briefing:morning", "briefing:evening");
  if (isWeekdayIst(now)) ids.push("market:open", "market:close");
  return ids;
}

async function pickPreviewSlot(slotId, now, usage, reserved) {
  if (slotId.startsWith("news:")) {
    return pickForcedNews(now, usage, Number(slotId.slice(5)), { preview: true, reservedIds: reserved.blogs });
  }
  if (slotId.startsWith("tool:")) {
    return pickSectionSpotlight(usage, now, Number(slotId.slice(5)), { preview: true, reservedTools: reserved.tools });
  }
  if (slotId === "headlines:morning" || slotId === "headlines:evening") {
    return pickHeadlinesCard({ phase: slotId.endsWith("evening") ? "evening" : "morning" }, now, usage, { preview: true });
  }
  if (slotId === "briefing:morning" || slotId === "briefing:evening") {
    return pickBriefingCard(slotId.endsWith("evening") ? "evening" : "morning", now, usage, undefined, { preview: true });
  }
  if (slotId === "market:open" || slotId === "market:close") {
    if (!isWeekdayIst(now)) return null;
    const phase = slotId.endsWith("close") ? "close" : "open";
    const id = `${phase === "open" ? "market-open" : "market-close"}:${now.dateKey}`;
    const status = await cardDone(id);
    let hub = null;
    let preview = false;
    try {
      hub = await loadMarketSnapshot(phase);
    } catch (err) {
      log("market preview quotes pending", { phase, reason: err instanceof Error ? err.message : "quote-fetch-failed" });
    }
    if (!hub && phase === "close") {
      hub = await loadMarketPreviewSnapshot().catch((err) => {
        log("market close preview fallback failed", { reason: err instanceof Error ? err.message : "quote-fetch-failed" });
        return null;
      });
      preview = Boolean(hub);
    }
    if (!hub) return null;
    return marketCard(phase, id, hub, now, status, { preview });
  }
  return null;
}

async function prepareBlogPreview(blog) {
  const original = blog.ogImage || blog.coverImage;
  const module = editorialModule(blog.category?.slug);
  const sourceImage = isGenericCover(original) ? null : publicUrl(original);
  let prepared = sourceImage ? await prepareJpeg(sourceImage, `blog-${blog.id}`, module, { headline: blog.title, kicker: blog.category?.name || module.label }).catch(() => null) : null;
  if (!prepared) {
    const headline = wrapLines(blog.title, 28, 3).map((line, index) =>
      `<text x="110" y="${477 + index * 68}" fill="#f8fafc" font-size="46" font-weight="700">${xmlEscape(line)}</text>`
    ).join("");
    const summary = wrapLines(cleanSummary(blog.title, blog.excerpt, blog.content), 50, 5).map((line, index) =>
      `<text x="110" y="${777 + index * 42}" fill="#d6e2f2" font-size="28">${xmlEscape(line)}</text>`
    ).join("");
    const svg = cardShell(blog.category?.name ?? "ContentVerse coverage", "News update", `
      <rect x="72" y="340" width="936" height="765" rx="30" fill="#161f32"/>
      <g font-family="Noto Sans, Noto Sans Devanagari, sans-serif">${headline}${summary}</g>
      <text x="110" y="1060" fill="#9bd9ff" font-size="24" font-weight="700">READ THE FULL STORY ON CONTENTVERSE</text>`, "#9bd9ff", { module });
    prepared = await renderCardJpeg(svg, `news-${blog.id}-${toolCardKey(svg).slice(5)}`, { reuse: true });
  }
  const facebook = buildCaption({
    title: blog.title,
    excerpt: blog.excerpt,
    content: blog.content,
    footer: `Read the full article: ${APP_URL}/blog/${blog.slug}\n\n${BRAND_HASHTAGS}`,
    limit: FB_CAPTION_LIMIT,
    stripLinkUrls: false,
  });
  return {
    title: blog.title,
    image: prepared.url,
    content: facebook,
    href: `${APP_URL}/blog/${blog.slug}`,
    contentId: blog.id,
  };
}

async function prepareCardPreview(card) {
  const key = card.assetKey ?? `${card.id.replace(/[^a-zA-Z0-9_-]+/g, "-")}-${toolCardKey(card.svg).slice(5)}`;
  const prepared = await renderCardJpeg(card.svg, key, { reuse: true });
  return {
    title: card.title,
    image: prepared.url,
    content: card.facebook,
    href: null,
    contentId: card.id,
  };
}

async function previewSchedule() {
  const now = istParts();
  const usage = await countsSince(24);
  const reserved = { blogs: new Set(), tools: new Set() };
  const slots = [];
  for (const slotId of todayPreviewSlotIds(now)) {
    try {
      const candidate = await pickPreviewSlot(slotId, now, usage, reserved);
      if (!candidate || candidate.done) {
        slots.push({ slotId, ok: false, error: "No preview available for this slot" });
        continue;
      }
      const preview = candidate.type === "blog"
        ? await prepareBlogPreview(candidate.item)
        : await prepareCardPreview(candidate);
      if (candidate.type === "blog") reserved.blogs.add(candidate.item.id);
      if (slotId.startsWith("tool:") && candidate.id) reserved.tools.add(candidate.id.split(":").at(-1));
      slots.push({ slotId, ok: true, ...preview });
    } catch (err) {
      slots.push({
        slotId,
        ok: false,
        error: err instanceof Error ? err.message : "Preview failed",
      });
    }
  }
  const payload = { ok: true, dateKey: now.dateKey, generatedAt: new Date().toISOString(), slots };
  await fs.promises.mkdir(SCHEDULE_STATE_DIR, { recursive: true });
  await fs.promises.writeFile(
    path.join(SCHEDULE_STATE_DIR, `${now.dateKey}-preview.json`),
    `${JSON.stringify(payload, null, 2)}\n`
  );
  console.log(`META_SCHEDULE_PREVIEW ${JSON.stringify(payload)}`);
}

async function main() {
  if (process.argv.includes("--preview-news-cards")) {
    await previewNewsCards();
    return;
  }
  const queueIndex = process.argv.indexOf("--queue-trending");
  if (queueIndex !== -1) {
    const file = process.argv[queueIndex + 1];
    if (!file) throw new Error("Provide a trending draft JSON file");
    await queueTrendingStory(file);
    return;
  }
  if (process.argv.includes("--list-tool-cards")) {
    console.log(JSON.stringify(toolSpotlights.map(item => ({
      path: item.path,
      title: item.title,
      module: item.module,
      image: `${APP_URL}/uploads/meta-social-${toolCardKey(spotlightSvg(item))}.jpg`,
    })), null, 2));
    return;
  }
  if (process.argv.includes("--prepare-tool-cards")) {
    await prepareToolCards();
    return;
  }
  if (process.argv.includes("--preview-cards")) {
    await previewCards();
    return;
  }
  if (process.argv.includes("--preview-schedule")) {
    await previewSchedule();
    return;
  }
  if (PUBLISH_SLOT) {
    await publishRequestedSlot(PUBLISH_SLOT);
    return;
  }

  const refreshOnly = process.argv.includes("--refresh-token");
  const scheduledOnly = process.argv.includes("--scheduled-only");
  const retryNewsOnly = process.argv.includes("--retry-news-only");
  const now = istParts();
  if (!DRY_RUN && !refreshOnly && !scheduledOnly && !retryNewsOnly && now.minute % 30 < CRON_CHECK_MINUTES) {
    await captureTrendFeed().catch(error => log("trend feed snapshot unavailable", { reason: error.message }));
  }

  if (refreshOnly) {
    await loadPublisherIntegration();
    log(DRY_RUN ? "meta token check complete" : "meta token refresh check complete");
    return;
  }
  if (!isInPostingWindow(now)) {
    log("outside posting window", { timeZone: "Asia/Kolkata", hours: "05:00–24:00" });
    return;
  }

  const usage = await countsSince(24);
  const scheduled = await planScheduledPublishing(now, usage);
  const candidateUsage = scheduled.card ? usage : scheduled.usage;
  const candidate = retryNewsOnly
    ? await pickIncompleteNews(candidateUsage)
    : scheduled.card ?? (scheduledOnly ? null
      : await pickFixedExtra(now, candidateUsage) ?? await pickHourlyNews(now, candidateUsage));
  if (!candidate) {
    log("no eligible public item");
    return;
  }

  const preview =
    candidate.type === "blog"
      ? {
          type: "blog",
          id: candidate.item.id,
          title: candidate.item.title,
          image: candidate.item.ogImage || candidate.item.coverImage,
        }
      : candidate.type === "card"
        ? {
            type: "card",
            contentType: candidate.contentType,
            id: candidate.id,
            title: candidate.title,
          }
        : {
            type: "reel",
            id: candidate.item.id,
            caption: String(candidate.item.caption).slice(0, 80),
          };
  if (DRY_RUN) {
    log("dry-run candidate", preview);
    return;
  }
  const integration = await loadPublisherIntegration();
  if (!isInPostingWindow(istParts())) {
    log("posting window closed before publish");
    return;
  }
  log("publishing candidate", preview);

  const fbDone = candidate.fbDone;
  const igDone = candidate.igDone || candidateUsage.instagram >= IG_API_DAILY_CAP;
  if (fbDone && igDone) {
    log("candidate already posted or caps reached");
    return;
  }

  if (candidate.briefingDraft) {
    const { phase, dateKey, items, replace } = candidate.briefingDraft;
    await saveCardState(briefingPath(phase, dateKey), items, replace);
  }
  if (candidate.newTrendDraft) {
    await saveTrendDraft(candidate.trendDateKey, candidate.newTrendDraft, false, candidate.replaceTrendDraft);
  }

  const outcome =
    candidate.type === "blog"
      ? await publishBlog(integration, candidate.item, fbDone, igDone)
      : candidate.type === "card"
        ? await publishCard(integration, candidate, fbDone, igDone)
        : await publishReel(integration, candidate.item, fbDone, igDone);

  const slotKey = slotKeyForCandidate(candidate, istParts());
  if (slotKey) {
    const results = outcome.results ?? [];
    await recordScheduleResult(slotKey, {
      contentId: candidate.type === "blog" ? candidate.item.id : candidate.id,
      contentType: candidate.type === "blog" ? "BLOG" : candidate.contentType,
      title: candidate.type === "blog" ? candidate.item.title : candidate.title,
      facebook: platformResult(fbDone, results, "facebook"),
      instagram: platformResult(igDone, results, "instagram"),
      error: results.find((row) => !row.success)?.error || null,
    });
  }

  await recordScheduleRun(outcome.results?.find((row) => !row.success)?.error || null);

  log("publish finished", {
    image: outcome.prepared.url,
    results: outcome.results,
  });
}

main()
  .catch(async (err) => {
    const error = err instanceof Error ? err.message : String(err);
    console.error("[meta-social] failed", error);
    await recordScheduleRun(error).catch(() => {});
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
