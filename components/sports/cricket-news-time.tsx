"use client";

import { useDictionary } from "@/components/i18n/use-dictionary";
import { formatRelativeNewsTime } from "@/lib/i18n/relative-news-time";

const exactTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export function CricketNewsTime({ addedAt, className }: { addedAt?: string; className?: string }) {
  const { dict } = useDictionary();
  if (!addedAt || !Number.isFinite(Date.parse(addedAt))) return null;
  return (
    <time
      dateTime={addedAt}
      title={"Added on ContentVerse · " + exactTime.format(new Date(addedAt)) + " IST"}
      className={className}
      suppressHydrationWarning
    >
      {formatRelativeNewsTime(addedAt, dict)}
    </time>
  );
}
