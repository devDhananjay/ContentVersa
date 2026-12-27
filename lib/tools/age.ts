export type AgeResult = {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  nextBirthdayInDays: number;
};

const DAY_MS = 86_400_000;

export function localCalendarDate(date = new Date()): string {
  return [date.getFullYear().toString().padStart(4, "0"), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
}

export function calculateAge(dobIso: string, asOfIso = localCalendarDate()): AgeResult | null {
  const dob = parseYmd(dobIso);
  const asOf = parseYmd(asOfIso);
  if (!dob || !asOf || asOf.getTime() < dob.getTime()) return null;

  const birthday = (year: number) => calendarDate(year, dob.getUTCMonth(), dob.getUTCDate());
  const currentYear = asOf.getUTCFullYear();
  const birthdayThisYear = birthday(currentYear);
  const lastBirthdayYear = birthdayThisYear > asOf ? currentYear - 1 : currentYear;
  const lastBirthday = birthday(lastBirthdayYear);
  const nextBirthday = birthday(lastBirthdayYear + 1);
  const years = lastBirthdayYear - dob.getUTCFullYear();

  const year = lastBirthday.getUTCFullYear();
  const month = lastBirthday.getUTCMonth();
  const day = lastBirthday.getUTCDate();
  const monthlyAnniversary = (months: number) => {
    const lastDay = calendarDate(year, month + months + 1, 0).getUTCDate();
    return calendarDate(year, month + months, Math.min(day, lastDay));
  };
  let months = Math.min(11, (currentYear - year) * 12 + asOf.getUTCMonth() - month);
  if (monthlyAnniversary(months) > asOf) months--;

  const days = (asOf.getTime() - monthlyAnniversary(months).getTime()) / DAY_MS;
  const totalDays = (asOf.getTime() - dob.getTime()) / DAY_MS;
  const nextBirthdayInDays = (nextBirthday.getTime() - asOf.getTime()) / DAY_MS;

  return { years, months, days, totalDays, nextBirthdayInDays };
}

function calendarDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
}

function parseYmd(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = calendarDate(y, mo - 1, d);
  if (y < 1 || dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}
