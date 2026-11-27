import type { AgeGroup } from "../types";

export function getAgeGroup(birthDate: string, today = new Date()): AgeGroup {
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const cutoff = (yearsAgo: number) => `${year - yearsAgo}-${month}-${day}`;

  if (birthDate > cutoff(1)) return "under-1";
  if (birthDate > cutoff(3)) return "1-3";
  if (birthDate >= cutoff(7)) return "3-7";
  return "over-7";
}

const plurals = new Intl.PluralRules("ru");

function formatUnit(count: number, one: string, few: string, many: string) {
  const form = plurals.select(count);
  return `${count} ${form === "one" ? one : form === "few" ? few : many}`;
}

export function formatAge(
  birthDate: string,
  birthDateExact: boolean,
  today = new Date(),
): string {
  const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number);
  let totalMonths =
    (today.getFullYear() - birthYear) * 12 + today.getMonth() + 1 - birthMonth;
  if (today.getDate() < birthDay) totalMonths--;

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (!birthDateExact) {
    if (years > 0) return `около ${formatUnit(years, "года", "лет", "лет")}`;
    if (months > 0) return `около ${formatUnit(months, "месяца", "месяцев", "месяцев")}`;
    return "меньше месяца";
  }

  const parts: string[] = [];
  if (years > 0) parts.push(formatUnit(years, "год", "года", "лет"));
  if (months > 0) parts.push(formatUnit(months, "месяц", "месяца", "месяцев"));
  const dateLabel = birthDate.split("-").reverse().join(".");
  return `${dateLabel} · ${parts.join(" ") || "меньше месяца"}`;
}
