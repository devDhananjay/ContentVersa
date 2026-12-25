import { existsSync } from "node:fs";
import path from "node:path";

export type MetaScheduleKind = "news" | "tool" | "headlines" | "briefing" | "market";

export type MetaScheduleSlotDef = {
  id: string;
  minute: number;
  windowEnd: number;
  kind: MetaScheduleKind;
  label: string;
};

export type IstDateParts = {
  dateKey: string;
  weekday: string;
  hour: number;
  minute: number;
  minutes: number;
};

const NEWS_HOURS = Array.from({ length: 19 }, (_, index) => 5 + index);
const TOOL_MINUTES = [6 * 60 + 20, 8 * 60 + 20, 11 * 60 + 20, 13 * 60 + 20, 16 * 60 + 20, 20 * 60 + 20];
const SLOT_ID_RE =
  /^(news:(?:[5-9]|1\d|2[0-3])|tool:[0-5]|headlines:(morning|evening)|briefing:(morning|evening)|market:(open|close))$/;

export function istDateParts(date = new Date()): IstDateParts {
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
  const get = (type: string) => parts.find((part) => part.type === type)?.value || "";
  const hour = Number(get("hour"));
  const minute = Number(get("minute"));
  return {
    dateKey: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: get("weekday"),
    hour,
    minute,
    minutes: hour * 60 + minute,
  };
}

export function isWeekdayIst(parts: Pick<IstDateParts, "weekday">) {
  return !["Sat", "Sun"].includes(parts.weekday);
}

export function istDayStart(dateKey: string) {
  return new Date(`${dateKey}T00:00:00+05:30`);
}

export function formatIstSlotTime(minute: number) {
  const hour = Math.floor(minute / 60);
  const mins = minute % 60;
  const hour12 = hour % 12 || 12;
  return `${hour12}:${String(mins).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

export function isMetaScheduleSlotId(id: string) {
  return SLOT_ID_RE.test(id);
}

export function listMetaScheduleSlots(now = new Date()): MetaScheduleSlotDef[] {
  const parts = istDateParts(now);
  const slots: MetaScheduleSlotDef[] = NEWS_HOURS.map((hour) => ({
    id: `news:${hour}`,
    minute: hour * 60,
    windowEnd: hour * 60 + 60,
    kind: "news",
    label: "Regular news",
  }));

  TOOL_MINUTES.forEach((minute, index) => {
    slots.push({
      id: `tool:${index}`,
      minute,
      windowEnd: minute + 40,
      kind: "tool",
      label: "Tool card",
    });
  });

  slots.push(
    {
      id: "headlines:morning",
      minute: 8 * 60 + 40,
      windowEnd: 9 * 60 + 20,
      kind: "headlines",
      label: "Morning headlines",
    },
    {
      id: "headlines:evening",
      minute: 18 * 60 + 40,
      windowEnd: 19 * 60 + 20,
      kind: "headlines",
      label: "Evening headlines",
    },
    {
      id: "briefing:morning",
      minute: 7 * 60,
      windowEnd: 8 * 60 + 30,
      kind: "briefing",
      label: "Morning briefing",
    },
    {
      id: "briefing:evening",
      minute: 19 * 60,
      windowEnd: 21 * 60 + 30,
      kind: "briefing",
      label: "Evening briefing",
    }
  );

  if (isWeekdayIst(parts)) {
    slots.push(
      {
        id: "market:open",
        minute: 9 * 60 + 30,
        windowEnd: 11 * 60,
        kind: "market",
        label: "Market open",
      },
      {
        id: "market:close",
        minute: 15 * 60 + 30,
        windowEnd: 21 * 60,
        kind: "market",
        label: "Market close",
      }
    );
  }

  return slots.sort((a, b) => a.minute - b.minute || a.id.localeCompare(b.id));
}

export function cardContentIdForSlot(slotId: string, dateKey: string) {
  if (slotId === "briefing:morning") return `briefing:${dateKey}`;
  if (slotId === "briefing:evening") return `briefing-evening:${dateKey}`;
  if (slotId === "market:open") return `market-open:${dateKey}`;
  if (slotId === "market:close") return `market-close:${dateKey}`;
  if (slotId === "headlines:morning") return `headlines:${dateKey}:morning`;
  if (slotId === "headlines:evening") return `headlines:${dateKey}:evening`;
  if (slotId.startsWith("tool:")) return `spotlight:${dateKey}:${slotId.slice(5)}:`;
  return null;
}

export function contentVerseRoot(cwd = process.cwd()) {
  const candidates = [cwd, path.resolve(cwd, ".."), path.resolve(cwd, "../..")];
  for (const root of candidates) {
    if (existsSync(path.join(root, "scripts/cron-meta-social.mjs"))) return root;
  }
  return cwd;
}
