import { tf, type Dictionary } from "./get-dictionary";

export function formatRelativeNewsTime(iso: string, dict: Dictionary): string {
  const timestamp = Date.parse(iso);
  if (!Number.isFinite(timestamp)) return tf(dict, "common.justNow", {}, "Just now");
  const minutes = Math.max(0, Math.round((Date.now() - timestamp) / 60_000));
  if (minutes < 1) return tf(dict, "common.justNow", {}, "Just now");
  if (minutes < 60) return tf(dict, "common.minsAgo", { n: minutes }, minutes + "m ago");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return tf(dict, "common.hoursAgo", { n: hours }, hours + "h ago");
  const days = Math.round(hours / 24);
  return tf(dict, "common.daysAgo", { n: days }, days + "d ago");
}
