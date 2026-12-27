export const biodataFieldLimit = (multiline: boolean) => multiline ? 1_200 : 160;

export function biodataToday() {
  const date = new Date();
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
}

const nameFields = new Set(["name", "fatherName", "motherName", "contactName"]);
const namePattern = /^(?=.*\p{L})[\p{L}\p{M}\p{Zs}\u200C\u200D.'’·-]+$/u;

function heightInCm(value: string): number {
  const metric = /^(\d+(?:\.\d+)?)\s*(cm|m)?$/i.exec(value);
  if (metric) {
    const amount = Number(metric[1]);
    return metric[2]?.toLowerCase() === "m" || (!metric[2] && amount < 3) ? amount * 100 : amount;
  }
  const imperial = /^(\d+)\s*(?:ft|feet|foot|['′’])\s*(?:(\d+(?:\.\d+)?)\s*(?:in(?:ches?)?|["″”])?)?$/i.exec(value);
  if (!imperial) return NaN;
  const inches = Number(imperial[2] ?? 0);
  return inches >= 12 ? NaN : (Number(imperial[1]) * 12 + inches) * 2.54;
}

export function validateBiodataField(
  name: string, rawValue: string, { multiline = false, today = biodataToday() }: { multiline?: boolean; today?: string } = {},
): string | undefined {
  const value = rawValue.trim();
  if (!value) return name === "name" ? "Enter your full name." : undefined;
  const limit = biodataFieldLimit(multiline);
  if (value.length > limit) return `Keep this field to ${limit.toLocaleString("en-IN")} characters or fewer.`;
  const content = multiline ? value.replace(/[\r\n\t]/g, "") : value;
  if (/\p{Cc}/u.test(content)) return "Remove unsupported characters from this field.";
  if (nameFields.has(name) && !namePattern.test(value)) return "Use letters and name punctuation, such as a hyphen or apostrophe.";

  switch (name) {
    case "birth": {
      const date = new Date(`${value}T00:00:00.000Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value || value < "1900-01-01") {
        return "Enter a valid birth date from 1900 onwards.";
      }
      return value > today ? "Date of birth cannot be in the future." : undefined;
    }
    case "birthtime":
      return /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value)
        ? undefined : "Enter a valid time of birth.";
    case "height": {
      const cm = heightInCm(value);
      return cm >= 50 && cm <= 275 ? undefined : "Enter a height like 165 cm, 1.65 m or 5 ft 5 in.";
    }
    case "contact":
      return /^\+?[\d() .-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ""))
        ? undefined : "Enter a phone number with 7 to 15 digits, including the country code if applicable.";
    case "contactEmail":
      return /^[^\s@]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(value)
        ? undefined : "Enter a valid email address, such as name@example.com.";
    default:
      return undefined;
  }
}
