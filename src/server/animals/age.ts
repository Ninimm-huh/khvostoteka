import type { AgeGroup } from "../types";

export function getAgeCutoffs(today: Date) {
  function yearsAgo(years: number) {
    const year = today.getFullYear() - years;
    const month = today.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    const day = Math.min(today.getDate(), lastDay);
    return [year, month + 1, day].map((n) => String(n).padStart(2, "0")).join("-");
  }
  return { one: yearsAgo(1), three: yearsAgo(3), seven: yearsAgo(7) };
}

export function getAgeGroup(birthDate: string, today = new Date()): AgeGroup {
  const { one, three, seven } = getAgeCutoffs(today);
  if (birthDate > one) return "under-1";
  if (birthDate > three) return "1-3";
  if (birthDate >= seven) return "3-7";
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
