import { NextRequest } from "next/server";
import type { VersieLink } from "./protocol";

const weatherPattern = /^(?:(?:what(?:'s| is) (?:the )?)?(?:weather|temperature)(?:\s+(?:today|now))?(?:\s+(?:in|for|at)\s+([\p{L}\p{M} .'-]{2,60}?))?(?:\s+(?:today|now))?|([\p{L}\p{M} .'-]{2,60}?)\s+(?:ka\s+)?(?:mausam|मौसम))[?!.]*$/iu;
const currencyPattern = /^(?:convert\s+)?(\d{1,10}(?:\.\d{1,4})?)\s*([a-z]{3})\s+(?:to|in|into|में)\s+([a-z]{3})[?!.]*$/i;

export async function getVersieLiveData(message: string, hi: boolean, signal: AbortSignal): Promise<{ reply: string; links: VersieLink[] } | null> {
  const weather = weatherPattern.exec(message);
  const currency = currencyPattern.exec(message);
  if (!weather && !currency) return null;
  const links = weather ? [{ label: "Weather", href: "/tools/weather" }] : [{ label: "Currency converter", href: "/tools/currency-converter" }];
  const unavailable = { links, reply: hi ? "अभी ताज़ा जानकारी की पुष्टि नहीं हो पाई।" : "I couldn't verify a current result." };
  const timeout = AbortSignal.any([signal, AbortSignal.timeout(4500)]);
  try {
    if (weather) {
      const city = weather[1] ?? weather[2];
      if (!city) return { links, reply: hi ? "भारत के किस शहर का मौसम जानना है?" : "Which city in India would you like the weather for?" };
      const { GET } = await import("@/app/api/tools/weather/route");
      const response = await GET(new NextRequest(`https://contentverse.co.in/api/tools/weather?city=${encodeURIComponent(city)}`, { signal: timeout }));
      if (!response.ok) return unavailable;
      const { place, current } = await response.json();
      if (typeof place?.name !== "string" || !Number.isFinite(current?.temperature_2m)) return unavailable;
      const details = hi ? `${place.name} का तापमान ${current.temperature_2m}°C है।` : `The latest temperature for ${place.name} is ${current.temperature_2m}°C.`;
      return { reply: typeof current.time === "string" ? `${details} ${hi ? "स्थानीय समय" : "Local observation"} ${current.time.replace("T", " ")}.` : details, links };
    }
    if (currency) {
      const [, amount, from, to] = currency;
      const { GET } = await import("@/app/api/tools/currency/route");
      const response = await GET(new NextRequest(`https://contentverse.co.in/api/tools/currency?amount=${amount}&from=${from.toUpperCase()}&to=${to.toUpperCase()}`, { signal: timeout }));
      if (!response.ok) return unavailable;
      const { result, date } = await response.json();
      if (!Number.isFinite(result)) return unavailable;
      const details = `${amount} ${from.toUpperCase()} = ${result.toLocaleString("en-IN", { maximumFractionDigits: 4 })} ${to.toUpperCase()}`;
      return { reply: date ? `${details} (${hi ? "संदर्भ दर की तारीख" : "reference rate dated"} ${date}).` : details, links };
    }
  } catch {
    return unavailable;
  }
  return null;
}
