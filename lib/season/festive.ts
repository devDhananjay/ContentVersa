/**
 * Seasonal site themes.
 * Christmas stays active through early January until a New Year style ships.
 * Force with NEXT_PUBLIC_FESTIVE_THEME=christmas|newyear or NEXT_PUBLIC_CHRISTMAS_DECOR=1.
 */
export type FestiveTheme = "christmas" | "newyear" | null;

export function getFestiveTheme(now = new Date()): FestiveTheme {
  const forced = process.env.NEXT_PUBLIC_FESTIVE_THEME?.trim().toLowerCase();
  if (forced === "christmas" || forced === "newyear") return forced;
  if (process.env.NEXT_PUBLIC_CHRISTMAS_DECOR === "1") return "christmas";
  // Local preview always shows Christmas until New Year decor exists
  if (process.env.NODE_ENV === "development") return "christmas";

  const m = now.getMonth(); // 0-indexed
  const d = now.getDate();

  // Christmas window: 1 Dec – 26 Dec
  if (m === 11 && d <= 26) return "christmas";

  // Placeholder window for future New Year style: 27 Dec – 5 Jan
  // Until that style ships, keep Christmas so the site is not bare.
  if ((m === 11 && d >= 27) || (m === 0 && d <= 5)) return "christmas";

  return null;
}

export function isChristmasSeason(now = new Date()) {
  return getFestiveTheme(now) === "christmas";
}
