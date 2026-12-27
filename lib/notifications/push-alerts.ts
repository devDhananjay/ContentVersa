/**
 * Cricket match reminders (30 min before) & stock watchlist open/close alerts.
 * Cron: /api/cron/push-alerts?job=cricket|stocks-open|stocks-close
 */
import { NotificationType } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  createUserNotificationsBulk,
  emailStockWatchlistDigests,
} from "@/lib/notifications/create";
import { sendEditorialPush } from "@/lib/notifications/editorial-delivery";
import { sendPushToUser } from "@/lib/notifications/push";
import { claimAlertDispatch, istDateKey } from "@/lib/notifications/alert-dispatch";
import { getCricketMatchList } from "@/lib/sports/data";
import { getMatchScoreSummary } from "@/lib/sports/transformers";
import type { SportMatch } from "@/lib/sports/types";
import { fetchNifty50TopMovers, fetchYahooQuotes } from "@/lib/finance/yahoo";
import { displaySymbol } from "@/lib/finance/transformers";
import type { NotificationPayload } from "@/lib/notifications/create";

const MATCH_LEAD_MINUTES = 30;
const MATCH_WINDOW_MIN = 25;
const MATCH_WINDOW_MAX = 35;

function matchStartsInReminderWindow(startDate: string): boolean {
  const start = new Date(startDate).getTime();
  if (Number.isNaN(start)) return false;
  const diffMin = (start - Date.now()) / 60_000;
  return diffMin >= MATCH_WINDOW_MIN && diffMin <= MATCH_WINDOW_MAX;
}

async function notifyUsers(payloads: NotificationPayload[], cricket = false) {
  if (!payloads.length) return { sent: 0, push: 0 };

  const sent = await createUserNotificationsBulk(payloads, { sendPush: false });

  let push = 0;
  for (let i = 0; i < payloads.length; i += 10) {
    const accepted = await Promise.all(
      payloads.slice(i, i + 10).map((p) =>
        sendPushToUser(p.userId, {
          title: p.title,
          body: p.message,
          link: p.link ?? undefined,
        }, cricket ? { editorialTopic: "cricket" } : undefined)
      )
    );
    push += accepted.reduce((total, count) => total + count, 0);
  }

  return { sent, push };
}

/** 30 minutes before a cricket match + live match start, mid-score & result alerts. */
export async function sendCricketMatchReminders() {
  if (!isDatabaseConfigured()) return { sent: 0, push: 0, match: null };

  const [matches, lifecycle] = await Promise.all([
    getCricketMatchList("upcoming"),
    sendCricketMatchLifecycleAlerts(),
  ]);
  const due = matches.filter(match => matchStartsInReminderWindow(match.startDate));
  if (!due.length) {
    return {
      sent: lifecycle.sent,
      push: lifecycle.push,
      match: null,
      lifecycle,
      pushSkipped: "no_match_in_reminder_window",
    };
  }

  const results = [];
  for (const match of due) results.push(await sendCricketReminder(match));
  return {
    ...results[0],
    sent: results.reduce((sum, result) => sum + result.sent, 0) + lifecycle.sent,
    push: results.reduce((sum, result) => sum + result.push, 0) + lifecycle.push,
    matches: results,
    lifecycle,
  };
}

async function dispatchCricketPhaseAlert(
  match: SportMatch,
  phase: "start" | "mid" | "end",
  en: { title: string; body: string },
  hi: { title: string; body: string }
) {
  const link = match.href ?? `/sports/match/${match.id}`;
  const eventKey = `${match.id}:${phase}`;
  const editorialPush = await sendEditorialPush("cricket", eventKey, {
    en: { ...en, link },
    hi: { ...hi, link: `/hi${link}` },
  });

  const alertKey = `cricket:${eventKey}`;
  const claimed = await claimAlertDispatch(alertKey);
  if (!claimed) return { sent: 0, push: 0, editorialPush, match: match.id, phase, skipped: true };

  const subscribers = await prisma.cricketAlertSubscription.findMany({
    where: { user: { banned: false } },
    select: { userId: true },
  });
  if (!subscribers.length) {
    return { sent: 0, push: 0, editorialPush, match: match.id, phase, subscribers: 0 };
  }

  const payloads: NotificationPayload[] = subscribers.map((sub) => ({
    userId: sub.userId,
    type: NotificationType.CRICKET_MATCH_REMINDER,
    title: en.title,
    message: en.body,
    link,
  }));

  const result = await notifyUsers(payloads, true);
  return { ...result, editorialPush, match: match.id, phase, subscribers: subscribers.length };
}

/** Sends start, mid-match score update, and end-match result/winner notifications. */
export async function sendCricketMatchLifecycleAlerts() {
  if (!isDatabaseConfigured()) return { sent: 0, push: 0, events: 0 };

  const [live, recent] = await Promise.all([
    getCricketMatchList("live").catch(() => [] as SportMatch[]),
    getCricketMatchList("recent").catch(() => [] as SportMatch[]),
  ]);

  let sent = 0;
  let push = 0;
  let events = 0;

  for (const match of live.slice(0, 8)) {
    const scores = getMatchScoreSummary(match);
    const matchName = `${match.team1.shortName || match.team1.name} vs ${match.team2.shortName || match.team2.name}`;
    const startRes = await dispatchCricketPhaseAlert(
      match,
      "start",
      {
        title: `Match Started · ${matchName}`,
        body: [match.matchDesc || match.seriesName, match.status || "Live now"].filter(Boolean).join(" · "),
      },
      {
        title: `मैच शुरू · ${matchName}`,
        body: [match.matchDesc || match.seriesName, match.status || "अभी लाइव"].filter(Boolean).join(" · "),
      }
    );
    sent += startRes.sent;
    push += startRes.push;
    if (!startRes.skipped) events++;

    const isMidStage = Boolean(
      (scores.team1 || scores.team2) &&
      (scores.team2 || /innings break|need|trail|lead|target/i.test(match.status))
    );
    if (isMidStage) {
      const scoreLine = [
        scores.team1 ? `${match.team1.shortName} ${scores.team1}` : "",
        scores.team2 ? `${match.team2.shortName} ${scores.team2}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      const midRes = await dispatchCricketPhaseAlert(
        match,
        "mid",
        {
          title: `Live Score · ${matchName}`,
          body: [scoreLine, match.status].filter(Boolean).join(" — "),
        },
        {
          title: `लाइव स्कोर · ${matchName}`,
          body: [scoreLine, match.status].filter(Boolean).join(" — "),
        }
      );
      sent += midRes.sent;
      push += midRes.push;
      if (!midRes.skipped) events++;
    }
  }

  for (const match of recent.slice(0, 8)) {
    const isComplete = !match.isLive && Boolean(match.status) && (
      /complete|post/i.test(match.state) ||
      /\b(won|tied|drawn|draw|no result|abandoned)\b/i.test(match.status)
    );
    if (!isComplete) continue;
    const scores = getMatchScoreSummary(match);
    const matchName = `${match.team1.shortName || match.team1.name} vs ${match.team2.shortName || match.team2.name}`;
    const scoreLine = [
      scores.team1 ? `${match.team1.shortName} ${scores.team1}` : "",
      scores.team2 ? `${match.team2.shortName} ${scores.team2}` : "",
    ]
      .filter(Boolean)
      .join(" | ");
    const endRes = await dispatchCricketPhaseAlert(
      match,
      "end",
      {
        title: `Match Result · ${matchName}`,
        body: [match.status, scoreLine ? `(${scoreLine})` : ""].filter(Boolean).join(" "),
      },
      {
        title: `मैच परिणाम · ${matchName}`,
        body: [match.status, scoreLine ? `(${scoreLine})` : ""].filter(Boolean).join(" "),
      }
    );
    sent += endRes.sent;
    push += endRes.push;
    if (!endRes.skipped) events++;
  }

  return { sent, push, events };
}

async function sendCricketReminder(soon: SportMatch) {
  const link = soon.href ?? `/sports/match/${soon.id}`;
  const matchName = `${soon.team1.name} vs ${soon.team2.name}`;
  const title = `Cricket · ${matchName}`;
  const start = new Date(soon.startDate);
  const matchDetails = [soon.matchDesc || soon.seriesName, soon.venue?.city];
  const reminder = (locale: string, starts: string) => {
    const time = new Intl.DateTimeFormat(locale, { timeStyle: "short", timeZone: "Asia/Kolkata" }).format(start);
    return [`${starts} ${time} IST`, ...matchDetails].filter(Boolean).join(" · ");
  };
  const message = reminder("en-IN", "Starts at");
  const editorialPush = await sendEditorialPush("cricket", `${soon.id}:${MATCH_LEAD_MINUTES}m`, {
    en: { title, body: message, link },
    hi: { title: `क्रिकेट · ${soon.team1.name} बनाम ${soon.team2.name}`, body: reminder("hi-IN", "शुरू होगा"), link: `/hi${link}` },
  });

  const alertKey = `cricket:${soon.id}:${MATCH_LEAD_MINUTES}m`;
  const claimed = await claimAlertDispatch(alertKey);
  if (!claimed) return { sent: 0, push: 0, editorialPush, match: soon.id, skipped: true };

  const subscribers = await prisma.cricketAlertSubscription.findMany({
    where: { user: { banned: false } },
    select: { userId: true },
  });

  if (!subscribers.length) {
    return { sent: 0, push: 0, editorialPush, match: soon.id, subscribers: 0 };
  }

  const payloads: NotificationPayload[] = subscribers.map((sub) => ({
    userId: sub.userId,
    type: NotificationType.CRICKET_MATCH_REMINDER,
    title,
    message,
    link,
  }));

  const result = await notifyUsers(payloads, true);
  return { ...result, editorialPush, match: soon.id, subscribers: subscribers.length };
}

type StockPhase = "open" | "close";

/** Market open/close price alerts for each user's watchlist symbols. */
export async function sendStockWatchlistSessionAlerts(phase: StockPhase) {
  if (!isDatabaseConfigured()) return { sent: 0, push: 0, phase };

  const dateKey = istDateKey();
  const items = await prisma.financeWatchlistItem.findMany({
    select: { userId: true, symbol: true },
    take: 5000,
  });
  if (!items.length) return { sent: 0, push: 0, phase };

  const symbols = [...new Set(items.map((i) => i.symbol))];
  const quotes = await fetchYahooQuotes(symbols);
  const quoteMap = new Map(quotes.map((q) => [q.symbol, q]));

  const payloads: NotificationPayload[] = [];

  for (const item of items) {
    const alertKey = `stock:${item.symbol}:${phase}:${dateKey}:${item.userId}`;
    const claimed = await claimAlertDispatch(alertKey);
    if (!claimed) continue;

    const q = quoteMap.get(item.symbol);
    if (!q) continue;

    const label = displaySymbol(item.symbol);
    const price = q.price.toLocaleString("en-IN", { maximumFractionDigits: 2 });
    const link = `/finance/stock/${label}`;

    if (phase === "open") {
      const openRef = q.previousClose ?? q.price;
      const title = `${label} market open`;
      const message = `${q.shortName || label} opened at ₹${price} (prev close ₹${openRef.toLocaleString("en-IN", { maximumFractionDigits: 2 })}).`;
      payloads.push({
        userId: item.userId,
        type: NotificationType.STOCK_WATCHLIST_ALERT,
        title,
        message,
        link,
      });
    } else {
      const title = `${label} market close`;
      const change =
        q.changePercent >= 0
          ? `+${q.changePercent.toFixed(2)}%`
          : `${q.changePercent.toFixed(2)}%`;
      const message = `${q.shortName || label} closed at ₹${price} (${change} today).`;
      payloads.push({
        userId: item.userId,
        type: NotificationType.STOCK_WATCHLIST_ALERT,
        title,
        message,
        link,
      });
    }
  }

  const moversRaw = await fetchNifty50TopMovers(5);
  const movers = {
    topGainers: moversRaw.gainers.map((q) => ({
      symbol: displaySymbol(q.symbol),
      name: q.shortName,
      price: q.price,
      changePercent: q.changePercent,
    })),
    topLosers: moversRaw.losers.map((q) => ({
      symbol: displaySymbol(q.symbol),
      name: q.shortName,
      price: q.price,
      changePercent: q.changePercent,
    })),
  };

  const result = await notifyUsers(payloads);
  const emails = await emailStockWatchlistDigests(payloads, phase, movers);
  return { ...result, phase, stocks: payloads.length, emails };
}

/** @deprecated Use sendStockWatchlistSessionAlerts('close') for large moves if needed */
export async function sendStockWatchlistAlerts() {
  return sendStockWatchlistSessionAlerts("close");
}

/**
 * Evening reminder for users with an active streak who haven't read enough today.
 * Cron: /api/cron/push-alerts?job=streak
 */
export async function sendStreakAtRiskAlerts() {
  if (!isDatabaseConfigured()) return { sent: 0, push: 0 };

  const dateKey = istDateKey();
  const yesterdayDate = new Date(`${dateKey}T12:00:00+05:30`);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = istDateKey(yesterdayDate);

  const atRisk = await prisma.profile.findMany({
    where: {
      streakDays: { gte: 1 },
      streakLastDate: yesterday,
    },
    select: {
      userId: true,
      streakDays: true,
    },
    take: 2000,
  });

  if (!atRisk.length) return { sent: 0, push: 0 };

  const payloads: NotificationPayload[] = [];

  for (const row of atRisk) {
    const alertKey = `streak-risk:${row.userId}:${dateKey}`;
    const claimed = await claimAlertDispatch(alertKey);
    if (!claimed) continue;

    const days = row.streakDays;
    payloads.push({
      userId: row.userId,
      type: NotificationType.SYSTEM,
      title: "Streak break hone wali hai",
      message: `Your ${days}-day reading streak ends tonight — padh lo before midnight IST.`,
      link: "/blogs",
    });
  }

  return notifyUsers(payloads);
}
